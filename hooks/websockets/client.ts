/* eslint-disable @typescript-eslint/no-explicit-any */
import { AsyncBatcher, AsyncDebouncer, AsyncQueuer } from "@tanstack/pacer";
import {
  EVENT_CLIENT_DEFAULTS,
  EVENT_CLIENT_STATUS,
  EVENT_ERROR_CODE,
  EVENT_OPERATION,
} from "./constants";
import {
  EventClientError,
  toEventClientError,
} from "./errors";
import type {
  ClientStatus,
  DebouncedEmitterOptions,
  EmitOptions,
  EmitResult,
  EventCallbackContext,
  EventClientObserver,
  EventClientOptions,
  EventKey,
  EventMapBase,
  ListenerConfig,
  ListenerHandle,
  TransportRuntime,
  SocketEvent,
} from "./types";
import type { TransportAdapter } from "./transports/base";

type ListenerHandler<
  TEventMap extends EventMapBase,
  TEvent extends EventKey<TEventMap>,
> = (
  payload: TEventMap[TEvent],
  context: EventCallbackContext<TEventMap, TEvent>,
) => Promise<void> | void;

interface ListenerRecord<
  TEventMap extends EventMapBase = EventMapBase,
  TEvent extends EventKey<TEventMap> = EventKey<TEventMap>,
> {
  event: TEvent;
  listenerId: string;
  handlerName: string;
  once: boolean;
  throwOnError: boolean;
  onEvent: ListenerHandler<TEventMap, TEvent>;
  onSuccess?: ListenerConfig<TEventMap, TEvent>["onSuccess"];
  onError?: ListenerConfig<TEventMap, TEvent>["onError"];
  debouncer?: AsyncDebouncer<
    (
      payload: TEventMap[TEvent],
      context: EventCallbackContext<TEventMap, TEvent>,
    ) => Promise<void>
  >;
}

export class EventClient<
  TEventMap extends EventMapBase,
> implements TransportRuntime<TEventMap> {
  private static instances = new Map<string, EventClient<any>>();

  static getInstance<TMap extends EventMapBase>(
    options: EventClientOptions<TMap> = {},
  ): EventClient<TMap> {
    const key = options.singletonKey ?? EVENT_CLIENT_DEFAULTS.singletonKey;
    const existing = EventClient.instances.get(key) as
      | EventClient<TMap>
      | undefined;

    if (existing) {
      return existing;
    }

    const instance = new EventClient<TMap>(options);
    EventClient.instances.set(key, instance);
    return instance;
  }

  static clearInstance(
    singletonKey: string = EVENT_CLIENT_DEFAULTS.singletonKey,
  ): boolean {
    return EventClient.instances.delete(singletonKey);
  }

  private readonly listeners = new Map<
    EventKey<TEventMap>,
    Map<string, ListenerRecord<TEventMap, any>>
  >();
  private readonly observers = new Map<
    string,
    EventClientObserver<TEventMap>
  >();
  private readonly transports = new Map<string, TransportAdapter<TEventMap>>();
  private readonly debouncedEmitters = new Map<string, unknown>();
  private readonly controlQueue: AsyncQueuer<() => Promise<unknown>>;
  private readonly dispatchQueue: AsyncQueuer<SocketEvent>;
  private readonly outboundBatcher: AsyncBatcher<SocketEvent>;

  private activeTransportName: string | null = null;
  private status: ClientStatus = EVENT_CLIENT_STATUS.idle;
  private lastError: EventClientError | null = null;
  private connectPromise: Promise<void> | null = null;

  private constructor(private readonly options: EventClientOptions<TEventMap>) {
    this.controlQueue = new AsyncQueuer<() => Promise<unknown>>(
      async (task) => task(),
      {
        concurrency:
          options.controlQueue?.concurrency ??
          EVENT_CLIENT_DEFAULTS.controlQueueConcurrency,
        wait: options.controlQueue?.wait ?? 0,
        maxSize: options.controlQueue?.maxSize,
        throwOnError: options.controlQueue?.throwOnError ?? false,
        started: true,
        onError: (error) => {
          void this.handleError(
            toEventClientError(error, {
              code: EVENT_ERROR_CODE.queueRejected,
              status: "error",
              message: "Control queue execution failed",
              transportName: this.activeTransportName ?? undefined,
            }),
          );
        },
      },
    );

    this.dispatchQueue = new AsyncQueuer<SocketEvent>(
      async (envelope) => this.dispatchIncomingEnvelope(envelope),
      {
        concurrency:
          options.dispatchQueue?.concurrency ??
          EVENT_CLIENT_DEFAULTS.dispatchConcurrency,
        wait: options.dispatchQueue?.wait ?? 0,
        maxSize: options.dispatchQueue?.maxSize,
        throwOnError: options.dispatchQueue?.throwOnError ?? false,
        started: true,
        onError: (error, envelope) => {
          void this.handleError(
            toEventClientError(error, {
              code: EVENT_ERROR_CODE.transportReceiveFailed,
              status: "error",
              message: `Incoming event dispatch failed for "${String(envelope.type)}"`,
              event: String(envelope.type),
              transportName: this.activeTransportName ?? undefined,
            }),
          );
        },
      },
    );

    this.outboundBatcher = new AsyncBatcher<SocketEvent>(
      async (batch) => this.flushBatch(batch),
      {
        wait: options.batch?.wait ?? EVENT_CLIENT_DEFAULTS.batchWaitMs,
        maxSize: options.batch?.maxSize ?? EVENT_CLIENT_DEFAULTS.batchMaxSize,
        throwOnError: options.batch?.throwOnError ?? false,
        started: true,
        onError: (error, batch) => {
          void this.handleError(
            toEventClientError(error, {
              code: EVENT_ERROR_CODE.transportSendFailed,
              status: "error",
              message: `Failed to send ${batch.length.toString()} batched event(s)`,
              transportName: this.activeTransportName ?? undefined,
            }),
          );
        },
      },
    );
  }

  getStatus(): ClientStatus {
    return this.status;
  }

  getLastError(): EventClientError | null {
    return this.lastError;
  }

  getActiveTransportName(): string | null {
    return this.activeTransportName;
  }

  registerTransport(adapter: TransportAdapter<TEventMap>): this {
    const existing = this.transports.get(adapter.name);
    const isActiveTransport = this.activeTransportName === adapter.name;
    const isLiveClient =
      this.status === EVENT_CLIENT_STATUS.connected ||
      this.status === EVENT_CLIENT_STATUS.connecting;

    if (existing && isActiveTransport && isLiveClient) {
      return this;
    }

    adapter.bind(this);
    this.transports.set(adapter.name, adapter);

    if (!this.activeTransportName) {
      this.activeTransportName = adapter.name;
    }

    return this;
  }

  useTransport(name: string): this {
    if (!this.transports.has(name)) {
      throw new EventClientError({
        code: EVENT_ERROR_CODE.transportNotFound,
        status: "error",
        message: `Transport "${name}" is not registered`,
        transportName: name,
      });
    }

    this.activeTransportName = name;
    return this;
  }

  async connect(): Promise<void> {
    if (this.status === EVENT_CLIENT_STATUS.connected) {
      return;
    }

    if (this.connectPromise) {
      return this.connectPromise;
    }

    this.connectPromise = this.enqueueControl(async () => {
      if (this.status === EVENT_CLIENT_STATUS.connected) {
        return;
      }

      const transport = this.requireActiveTransport();
      this.updateStatus(EVENT_CLIENT_STATUS.connecting);

      try {
        await transport.connect();
        this.updateStatus(EVENT_CLIENT_STATUS.connected);
      } catch (error) {
        this.updateStatus(EVENT_CLIENT_STATUS.error);
        throw toEventClientError(error, {
          code: EVENT_ERROR_CODE.transportConnectFailed,
          status: "error",
          message: `Failed to connect transport "${transport.name}"`,
          transportName: transport.name,
        });
      }
    });

    try {
      await this.connectPromise;
    } finally {
      this.connectPromise = null;
    }
  }

  async disconnect(code?: number, reason?: string): Promise<void> {
    await this.enqueueControl(async () => {
      const transport = this.requireActiveTransport();
      this.updateStatus(EVENT_CLIENT_STATUS.disconnecting);

      if (
        this.options.flushOnDisconnect ??
        EVENT_CLIENT_DEFAULTS.flushOnDisconnect
      ) {
        await this.outboundBatcher.flush();
      }

      await transport.disconnect(code, reason);
      this.updateStatus(EVENT_CLIENT_STATUS.disconnected);
    });
  }

  subscribe<TEvent extends EventKey<TEventMap>>(
    event: TEvent,
    onEvent: ListenerHandler<TEventMap, TEvent>,
    config: ListenerConfig<TEventMap, TEvent> = {},
  ): ListenerHandle<TEventMap, TEvent> {
    const eventListeners =
      this.listeners.get(event) ??
      new Map<string, ListenerRecord<TEventMap, any>>();
    const listenerId =
      config.listenerId ?? this.createId(`listener:${String(event)}`);
    const handlerName =
      (config.handlerName ?? onEvent.name) || `handle:${String(event)}`;

    const record: ListenerRecord<TEventMap, TEvent> = {
      event,
      listenerId,
      handlerName,
      once: config.once ?? false,
      throwOnError:
        config.throwOnError ??
        this.options.throwOnListenerError ??
        EVENT_CLIENT_DEFAULTS.throwOnListenerError,
      onEvent,
      onSuccess: config.onSuccess,
      onError: config.onError,
      debouncer: config.debounceMs
        ? new AsyncDebouncer(
            async (
              payload: TEventMap[TEvent],
              context: EventCallbackContext<TEventMap, TEvent>,
            ) => {
              await onEvent(payload, context);
            },
            {
              wait: config.debounceMs,
              throwOnError: false,
            },
          )
        : undefined,
    };

    eventListeners.set(listenerId, record);
    this.listeners.set(event, eventListeners);

    return {
      event,
      listenerId,
      unsubscribe: () => this.unsubscribe(event, listenerId),
    };
  }

  unsubscribe<TEvent extends EventKey<TEventMap>>(
    event: TEvent,
    listenerId: string,
  ): boolean {
    const eventListeners = this.listeners.get(event);
    if (!eventListeners) {
      return false;
    }

    const removed = eventListeners.delete(listenerId);

    if (eventListeners.size === 0) {
      this.listeners.delete(event);
    }

    return removed;
  }

  unsubscribeAll(event?: EventKey<TEventMap>): number {
    if (event) {
      const count = this.listeners.get(event)?.size ?? 0;
      this.listeners.delete(event);
      return count;
    }

    let removed = 0;
    for (const listeners of this.listeners.values()) {
      removed += listeners.size;
    }
    this.listeners.clear();
    return removed;
  }

  observe(observer: EventClientObserver<TEventMap>): string {
    const id = observer.id ?? this.createId("observer");
    this.observers.set(id, observer);
    return id;
  }

  unobserve(id: string): boolean {
    return this.observers.delete(id);
  }

  async emit<TEvent extends EventKey<TEventMap>>(
    event: TEvent,
    payload: TEventMap[TEvent],
    options: EmitOptions = {},
  ): Promise<EmitResult<TEventMap, TEvent>> {
    const transport = this.requireActiveTransport();
    const envelope = this.createEnvelope(event, payload, options);

    await this.notifyObservers("onEmit", envelope);

    if (options.immediate) {
      await transport.send(envelope);
      return { event, envelope, transportName: transport.name, batched: false };
    }

    await this.outboundBatcher.addItem(envelope);
    return { event, envelope, transportName: transport.name, batched: true };
  }

  createDebouncedEmitter<TEvent extends EventKey<TEventMap>>(
    event: TEvent,
    options: DebouncedEmitterOptions = {},
  ): (
    payload: TEventMap[TEvent],
  ) => Promise<EmitResult<TEventMap, TEvent> | undefined> {
    const defaultDebounceWait =
      typeof this.options.debounce?.wait === "number"
        ? this.options.debounce.wait
        : EVENT_CLIENT_DEFAULTS.debounceWaitMs;
    const debounceWait = options.wait ?? defaultDebounceWait;
    const key = `${String(event)}:${debounceWait}`;
    const existing = this.debouncedEmitters.get(key) as
      | AsyncDebouncer<
          (payload: TEventMap[TEvent]) => Promise<EmitResult<TEventMap, TEvent>>
        >
      | undefined;

    if (existing) {
      return async (payload) => {
        const pending = await existing.maybeExecute(payload);
        return pending ? await pending : undefined;
      };
    }

    const debouncer = new AsyncDebouncer<
      (payload: TEventMap[TEvent]) => Promise<EmitResult<TEventMap, TEvent>>
    >(
      async (payload: TEventMap[TEvent]) =>
        this.emit(event, payload, {
          immediate: false,
        }),
      {
        wait: debounceWait,
        leading: options.leading ?? false,
        trailing: options.trailing ?? true,
        throwOnError: false,
      },
    );

    this.debouncedEmitters.set(key, debouncer);
    return async (payload) => {
      const pending = await debouncer.maybeExecute(payload);
      return pending ? await pending : undefined;
    };
  }

  async receive(envelope: SocketEvent): Promise<void> {
    await this.notifyObservers("onReceive", envelope);
    this.dispatchQueue.addItem(envelope);
  }

  async onTransportConnected(transportName: string): Promise<void> {
    this.activeTransportName = transportName;
    this.updateStatus(EVENT_CLIENT_STATUS.connected);

    for (const observer of this.observers.values()) {
      await observer.onConnect?.(transportName);
    }
  }

  async onTransportDisconnected(transportName: string): Promise<void> {
    this.updateStatus(EVENT_CLIENT_STATUS.disconnected);

    for (const observer of this.observers.values()) {
      await observer.onDisconnect?.(transportName);
    }
  }

  async onTransportError(
    error: Parameters<TransportRuntime<TEventMap>["onTransportError"]>[0],
  ): Promise<void> {
    await this.handleError(toEventClientError(error));
  }

  private async enqueueControl<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const accepted = this.controlQueue.addItem(async () => {
        try {
          resolve(await task());
        } catch (error) {
          reject(error);
        }
      });

      if (!accepted) {
        reject(
          new EventClientError({
            code: EVENT_ERROR_CODE.queueRejected,
            status: "error",
            message: "Control queue rejected the task",
            transportName: this.activeTransportName ?? undefined,
          }),
        );
      }
    });
  }

  private async flushBatch(batch: SocketEvent[]): Promise<void> {
    const transport = this.requireActiveTransport();
    await this.notifyObserverBatch(transport.name, batch);

    if (transport.sendBatch) {
      await transport.sendBatch(batch);
      return;
    }

    await Promise.all(batch.map((envelope) => transport.send(envelope)));
  }

  private async dispatchIncomingEnvelope(envelope: SocketEvent): Promise<void> {
    const eventListeners = this.listeners.get(
      envelope.type as unknown as EventKey<TEventMap>,
    );
    if (!eventListeners?.size) {
      return;
    }

    await Promise.allSettled(
      Array.from(eventListeners.values()).map(async (record) => {
        const context = this.createContext(record, envelope, {
          operation: EVENT_OPERATION.listener,
          functionName: record.handlerName,
          transportName: this.activeTransportName ?? undefined,
          sentPayload: undefined,
          receivedPayload: envelope.payload,
          status: "success",
          message: `Listener "${record.handlerName}" handled "${String(envelope.type)}"`,
        });

        try {
          if (record.debouncer) {
            const pending = await record.debouncer.maybeExecute(
              envelope.payload,
              context,
            );
            if (pending) {
              await pending;
            }
          } else {
            await record.onEvent(envelope.payload, context);
          }

          await record.onSuccess?.(envelope.payload, context);

          if (record.once) {
            this.unsubscribe(record.event, record.listenerId);
          }
        } catch (error) {
          const normalizedError = toEventClientError(error, {
            code: EVENT_ERROR_CODE.listenerFailed,
            status: "error",
            message: `Listener "${record.handlerName}" failed`,
            event: String(record.event),
            listenerId: record.listenerId,
            transportName: this.activeTransportName ?? undefined,
          });

          const errorContext = this.createContext(record, envelope, {
            operation: EVENT_OPERATION.listener,
            functionName: record.handlerName,
            transportName: this.activeTransportName ?? undefined,
            sentPayload: undefined,
            receivedPayload: envelope.payload,
            status: "error",
            message: normalizedError.message,
            errorStatus: normalizedError.status,
            errorMessage: normalizedError.message,
            error: normalizedError,
          });

          await record.onError?.(normalizedError, errorContext);
          await this.handleError(normalizedError);

          if (record.throwOnError) {
            throw normalizedError;
          }
        }
      }),
    );
  }

  private createEnvelope<TEvent extends EventKey<TEventMap>>(
    event: TEvent,
    payload: TEventMap[TEvent],
    options?: EmitOptions,
  ): SocketEvent {
    return {
      type: event,
      payload,
      client_ref: options?.client_ref,
    } as unknown as SocketEvent;
  }

  private createContext<TEvent extends EventKey<TEventMap>>(
    record: ListenerRecord<TEventMap, TEvent>,
    envelope: SocketEvent,
    overrides: Omit<
      EventCallbackContext<TEventMap, TEvent>,
      "event" | "listenerId" | "envelope"
    >,
  ): EventCallbackContext<TEventMap, TEvent> {
    return {
      event: record.event,
      listenerId: record.listenerId,
      envelope,
      ...overrides,
    };
  }

  private requireActiveTransport(): TransportAdapter<TEventMap> {
    if (!this.activeTransportName) {
      throw new EventClientError({
        code: EVENT_ERROR_CODE.transportNotSelected,
        status: "error",
        message: "No active transport selected",
      });
    }

    const transport = this.transports.get(this.activeTransportName);
    if (!transport) {
      throw new EventClientError({
        code: EVENT_ERROR_CODE.transportNotFound,
        status: "error",
        message: `Transport "${this.activeTransportName}" is not registered`,
        transportName: this.activeTransportName,
      });
    }

    return transport;
  }

  private updateStatus(status: ClientStatus): void {
    this.status = status;

    for (const observer of this.observers.values()) {
      void observer.onStatusChange?.(status);
    }
  }

  private async handleError(error: EventClientError): Promise<void> {
    this.lastError = error;
    this.updateStatus(EVENT_CLIENT_STATUS.error);

    for (const observer of this.observers.values()) {
      await observer.onError?.(error);
    }
  }

  private async notifyObservers(
    method: "onEmit" | "onReceive",
    envelope: SocketEvent,
  ): Promise<void> {
    for (const observer of this.observers.values()) {
      if (method === "onEmit") {
        await observer.onEmit?.(envelope);
      } else {
        await observer.onReceive?.(envelope);
      }
    }
  }

  private async notifyObserverBatch(
    transportName: string,
    batch: SocketEvent[],
  ): Promise<void> {
    for (const observer of this.observers.values()) {
      await observer.onBatch?.(transportName, batch);
    }
  }

  private createId(prefix: string): string {
    const random = Math.random().toString(36).slice(2, 10);
    return `${prefix}:${Date.now().toString(36)}:${random}`;
  }
}
