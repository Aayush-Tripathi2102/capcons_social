import { EVENT_ERROR_CODE } from "../constants";
import { EventClientError } from "../errors";
import type {
  EventMapBase,
  SocketEvent,
  TransportRuntime,
  TransportSendResult,
} from "../types";
import type { TransportAdapter } from "./base";

export interface WebSocketTransportOptions {
  url: string | (() => string | Promise<string>);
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

  private heartbeatInterval?: ReturnType<typeof setInterval>;
  private lastPong = Date.now();

  // config
  private readonly PING_INTERVAL = 10000;
  private readonly PONG_TIMEOUT = 15000;

  constructor(name: string, options: WebSocketTransportOptions) {
    this.name = name;
    this.options = options;
  }

  bind(runtime: TransportRuntime<TEventMap>): void {
    this.runtime = runtime;
  }

  async connect(): Promise<void> {
    if (this.isConnected()) {
      console.log("socket already connected");
      return;
    }

    const url =
      typeof this.options.url === "function"
        ? await this.options.url()
        : this.options.url;

    const factory =
      this.options.createSocket ??
      ((nextUrl: string, protocols?: string | string[]) =>
        new WebSocket(nextUrl, protocols));

    await new Promise<void>((resolve, reject) => {
      const socket = factory(url, this.options.protocols);
      this.socket = socket;
      let hasOpened = false;
      let isSettled = false;

      const rejectOnce = (error: EventClientError) => {
        if (isSettled) {
          return;
        }

        isSettled = true;
        reject(error);
      };

      socket.onopen = () => {
        hasOpened = true;
        isSettled = true;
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
        rejectOnce(error);
      };

      socket.onclose = (event) => {
        this.stopHeartbeat();
        this.socket = null;
        void this.runtime?.onTransportDisconnected(this.name);
        console.log("Closed", event.code, event.reason);

        if (!hasOpened) {
          rejectOnce(
            new EventClientError({
              code: EVENT_ERROR_CODE.transportConnectFailed,
              status: "error",
              message: `WebSocket connection closed before open for transport "${this.name}"`,
              transportName: this.name,
            }),
          );
        }
      };

      socket.onmessage = (event) => {
        void this.handleMessage(event.data);
      };
    });

    console.log("connected");
  }

  async disconnect(code?: number, reason?: string): Promise<void> {
    if (!this.socket) {
      return;
    }

    this.socket.close(code, reason);
    this.socket = null;
    console.log("socket disconnected");
  }

  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  async send(envelope: SocketEvent): Promise<TransportSendResult> {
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
      const normalizedEnvelope =
        normalized && typeof normalized === "object"
          ? (normalized as { type?: string; payload?: unknown })
          : null;

      const eventMap: Record<string, string> = {
        msg: "chat.message.send", // it emit msg event when user send msg
        dm: "chat.message.send", // it gets dm event when user send msg
        editmsg: "chat.message.edit", // it emit editmsg event when user edit msg and save changes
        edmsg: "chat.message.edit", // broadcast edit event after server updates the message
        read: "chat.message.read", // it emit read event when user read msg of other person
        rdmsg: "chat.message.read", // it gets rdmsg event when other person read user's msg
        delmsg: "chat.message.delete", // self-echo: sender receives this after deleting
        dcmsg: "chat.message.delete", // recipient receives this when other user deletes
        gcmsg: "chat.message.send"
      };

      const mappedEvent = normalizedEnvelope?.type
        ? eventMap[normalizedEnvelope.type]
        : undefined;

      if (!mappedEvent) return;

      const normalizedPayload =
        normalizedEnvelope?.type === "edmsg" &&
        normalizedEnvelope.payload &&
        typeof normalizedEnvelope.payload === "object"
          ? {
              message_id:
                (
                  normalizedEnvelope.payload as {
                    _id?: string;
                    sender_msg_id?: string;
                  }
                )._id ??
                (
                  normalizedEnvelope.payload as {
                    _id?: string;
                    sender_msg_id?: string;
                  }
                ).sender_msg_id ??
                "",
              content: (
                normalizedEnvelope.payload as {
                  content?: string;
                }
              ).content ?? "",
            }
          : normalizedEnvelope?.payload;

      const envelope = {
        type: mappedEvent,
        payload: normalizedPayload,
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

  private startHeartbeat() {
    this.stopHeartbeat(); // safety

    this.lastPong = Date.now();

    this.heartbeatInterval = setInterval(() => {
      if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return;

      // send ping
      this.socket.send(
        (this.options.serialize ?? JSON.stringify)({ type: "ping" }),
      );

      // check if stale
      if (Date.now() - this.lastPong > this.PONG_TIMEOUT) {
        console.log("Heartbeat timeout → closing socket");

        this.socket.close();
        this.stopHeartbeat();
      }
    }, this.PING_INTERVAL);
  }

  private stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = undefined;
    }
  }
}
