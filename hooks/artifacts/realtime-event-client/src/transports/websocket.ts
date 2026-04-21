import { EVENT_DIRECTION, EVENT_ERROR_CODE } from "../constants";
import { EventClientError } from "../errors";
import type {
  EventMapBase,
  SocketEvent,
  TransportRuntime,
  TransportSendResult,
} from "../types";
import type { TransportAdapter } from "./base";

export interface WebSocketTransportOptions {
  url: string | (() => string);
  protocols?: string | string[];
  createSocket?: (url: string, protocols?: string | string[]) => WebSocket;
  parse?: (raw: string) => unknown;
  serialize?: (value: unknown) => string;
}

export class WebSocketTransportAdapter<
  TEventMap extends EventMapBase,
> implements TransportAdapter<TEventMap> {
  readonly name: string;
  private runtime?: TransportRuntime<TEventMap>;
  private socket: WebSocket | null = null;
  private readonly options: WebSocketTransportOptions;

  constructor(name: string, options: WebSocketTransportOptions) {
    this.name = name;
    this.options = options;
  }

  bind(runtime: TransportRuntime<TEventMap>): void {
    this.runtime = runtime;
  }

  async connect(): Promise<void> {
    if (this.isConnected()) {
      return;
    }

    const url =
      typeof this.options.url === "function"
        ? this.options.url()
        : this.options.url;
    const factory =
      this.options.createSocket ??
      ((nextUrl: string, protocols?: string | string[]) =>
        new WebSocket(nextUrl, protocols));

    await new Promise<void>((resolve, reject) => {
      const socket = factory(url, this.options.protocols);
      this.socket = socket;

      socket.onopen = () => {
        void this.runtime?.onTransportConnected(this.name);
        resolve();
      };

      socket.onerror = () => {
        const error = new EventClientError({
          code: EVENT_ERROR_CODE.transportConnectFailed,
          status: "error",
          message: `WebSocket connection failed for transport "${this.name}"`,
          transportName: this.name,
        });

        void this.runtime?.onTransportError(error);
        reject(error);
      };

      socket.onclose = () => {
        void this.runtime?.onTransportDisconnected(this.name);
      };

      socket.onmessage = (event) => {
        void this.handleMessage(event.data);
      };
    });
  }

  async disconnect(code?: number, reason?: string): Promise<void> {
    if (!this.socket) {
      return;
    }

    this.socket.close(code, reason);
    this.socket = null;
  }

  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  async send(
    envelope: SocketEvent,
  ): Promise<TransportSendResult> {
    if (!this.socket || !this.isConnected()) {
      throw new EventClientError({
        code: EVENT_ERROR_CODE.transportDisconnected,
        status: "error",
        message: `Transport "${this.name}" is not connected`,
        event: envelope.type,
        transportName: this.name,
      });
    }

    const outboundMap: Record<string, string> = {
      "chat.message.send": "msg",
      "chat.message.edit": "editmsg",
      "chat.message.read": "read",
      "chat.message.delete": "delmsg",
    };

    const mappedType = outboundMap[envelope.type] || envelope.type;

    const mappedEnvelope = {
      ...envelope,
      type: mappedType,
    };

    const serialize = this.options.serialize ?? JSON.stringify;
    this.socket.send(serialize(mappedEnvelope));

    return {
      ok: true,
      message: "sent",
    };
  }

  async sendBatch(envelopes: SocketEvent[]): Promise<TransportSendResult[]> {
    return Promise.all(envelopes.map((envelope) => this.send(envelope)));
  }

  private async handleMessage(rawData: unknown): Promise<void> {
    const parse = this.options.parse ?? JSON.parse;

    try {
      const normalized = typeof rawData === "string" ? parse(rawData) : rawData;

      const eventMap: Record<string, string> = {
        msg: "chat.message.send",
        editmsg: "chat.message.edit",
        read: "chat.message.read",
        delmsg: "chat.message.delete",
      };

      const mappedEvent = eventMap[normalized.type];

      if (!mappedEvent) return;

      console.log(mappedEvent)

      const envelope = {
        ...normalized.payload,
        type: mappedEvent,
      } as SocketEvent;

      await this.runtime?.receive(envelope);
    } catch (error) {
      await this.runtime?.onTransportError(
        new EventClientError({
          code: EVENT_ERROR_CODE.invalidMessage,
          status: "error",
          message: `Transport "${this.name}" received an invalid message`,
          transportName: this.name,
          cause: error,
        }),
      );
    }
  }
}
