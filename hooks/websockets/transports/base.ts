import type {
  EventMapBase,
  SocketEvent,
  TransportRuntime,
  TransportSendResult,
} from "../types";

export interface TransportAdapter<
  TEventMap extends EventMapBase = EventMapBase,
> {
  readonly name: string;
  bind(runtime: TransportRuntime<TEventMap>): void;
  connect(): Promise<void>;
  disconnect(code?: number, reason?: string): Promise<void>;
  isConnected(): boolean;
  send(envelope: SocketEvent): Promise<TransportSendResult>;
  sendBatch?(envelopes: SocketEvent[]): Promise<TransportSendResult[]>;
}
