import type { AsyncBatcherOptions, AsyncDebouncerOptions, AsyncQueuerOptions } from "@tanstack/pacer";
import type { EVENT_CLIENT_STATUS, EVENT_DIRECTION, EVENT_OPERATION } from "./constants";

export type EventMapBase = object;
export type EventKey<TEventMap extends EventMapBase> = Extract<keyof TEventMap, string>;
export type ClientStatus = (typeof EVENT_CLIENT_STATUS)[keyof typeof EVENT_CLIENT_STATUS];
export type EventDirection = (typeof EVENT_DIRECTION)[keyof typeof EVENT_DIRECTION];
export type EventOperation = (typeof EVENT_OPERATION)[keyof typeof EVENT_OPERATION];
export type MaybePromise<T> = T | Promise<T>;

export type BaseMessage = {
  _id?: string;
  from: string;
  content: string;
  object_links?: string[];
  sender_msg_id: string;
  sent_at?: string;
  delivered_at?: string;
  read_at?: string;
  deleted_by_sender?: boolean;
};

export type DMMessage = BaseMessage & {
  type: "dm";
  to: string;
  room_id: string;
};

export type GroupMessage = BaseMessage & {
  type: "group";
  room_id: string;
};

export type MsgPayload = DMMessage | GroupMessage;

export type EditMsgPayload = {
  message_id: string;
  content: string;
};

export type ReadPayload = {
  ack_type: "ackread";
  room_id: string;
  to: string;
};

export type DeletePayload = {
  message_ids: string[];
};

export type SocketEvent =
  | {
      type: "msg" | "dm" | "room" | "group";
      payload: MsgPayload;
      server_seq?: number;
      client_ref?: string;
    }
  | {
      type: "editmsg" | "edmsg";
      payload: EditMsgPayload;
      server_seq?: number;
      client_ref?: string;
    }
  | {
      type: "read" | "rdmsg";
      payload: ReadPayload;
      server_seq?: number;
      client_ref?: string;
    }
  | {
      type: "delmsg";
      payload: DeletePayload;
      server_seq?: number;
      client_ref?: string;
    };



export interface EventClientErrorShape {
  code: string;
  status: string;
  message: string;
  event?: string;
  listenerId?: string;
  transportName?: string;
  cause?: unknown;
  details?: Record<string, unknown>;
}

export interface EventCallbackContext<
  TEventMap extends EventMapBase = EventMapBase,
  TEvent extends EventKey<TEventMap> = EventKey<TEventMap>,
> {
  event: TEvent;
  operation: EventOperation;
  functionName: string;
  listenerId?: string;
  transportName?: string;
  sentPayload?: TEventMap[TEvent];
  receivedPayload?: TEventMap[TEvent];
  envelope: SocketEvent;
  status: "success" | "error";
  message: string;
  errorStatus?: string;
  errorMessage?: string;
  error?: unknown;
}

export interface ListenerConfig<
  TEventMap extends EventMapBase = EventMapBase,
  TEvent extends EventKey<TEventMap> = EventKey<TEventMap>,
> {
  listenerId?: string;
  handlerName?: string;
  once?: boolean;
  debounceMs?: number;
  throwOnError?: boolean;
  onSuccess?: (
    payload: TEventMap[TEvent],
    context: EventCallbackContext<TEventMap, TEvent>,
  ) => MaybePromise<void>;
  onError?: (
    error: EventClientErrorShape,
    context: EventCallbackContext<TEventMap, TEvent>,
  ) => MaybePromise<void>;
}

export interface ListenerHandle<
  TEventMap extends EventMapBase = EventMapBase,
  TEvent extends EventKey<TEventMap> = EventKey<TEventMap>,
> {
  event: TEvent;
  listenerId: string;
  unsubscribe: () => boolean;
}

export interface EmitOptions {
  correlationId?: string;
  source?: string;
  metadata?: Record<string, unknown>;
  immediate?: boolean;
  client_ref?: string;
}

export interface EmitResult<
  TEventMap extends EventMapBase = EventMapBase,
  TEvent extends EventKey<TEventMap> = EventKey<TEventMap>,
> {
  event: TEvent;
  envelope: SocketEvent;
  transportName: string;
  batched: boolean;
}

export interface TransportSendResult {
  ok: boolean;
  message?: string;
  details?: Record<string, unknown>;
}

export interface EventClientObserver<TEventMap extends EventMapBase = EventMapBase> {
  id?: string;
  onConnect?: (transportName: string) => MaybePromise<void>;
  onDisconnect?: (transportName: string) => MaybePromise<void>;
  onEmit?: (envelope: SocketEvent) => MaybePromise<void>;
  onReceive?: (envelope: SocketEvent) => MaybePromise<void>;
  onBatch?: (transportName: string, envelopes: SocketEvent[]) => MaybePromise<void>;
  onError?: (error: EventClientErrorShape) => MaybePromise<void>;
  onStatusChange?: (status: ClientStatus) => MaybePromise<void>;
}

export interface EventClientOptions<TEventMap extends EventMapBase = EventMapBase> {
  singletonKey?: string;
  batch?: Pick<
    AsyncBatcherOptions<SocketEvent>,
    "maxSize" | "wait" | "throwOnError"
  >;
  controlQueue?: Pick<
    AsyncQueuerOptions<() => Promise<unknown>>,
    "concurrency" | "wait" | "maxSize" | "throwOnError"
  >;
  dispatchQueue?: Pick<
    AsyncQueuerOptions<SocketEvent>,
    "concurrency" | "wait" | "maxSize" | "throwOnError"
  >;
  debounce?: Pick<AsyncDebouncerOptions<(payload: unknown) => Promise<unknown>>, "wait">;
  flushOnDisconnect?: boolean;
  throwOnListenerError?: boolean;
}

export interface DebouncedEmitterOptions {
  wait?: number;
  leading?: boolean;
  trailing?: boolean;
}

export interface TransportRuntime<TEventMap extends EventMapBase = EventMapBase> {
  receive: (envelope: SocketEvent) => Promise<void>;
  onTransportConnected: (transportName: string) => Promise<void>;
  onTransportDisconnected: (transportName: string) => Promise<void>;
  onTransportError: (error: EventClientErrorShape) => Promise<void>;
}
