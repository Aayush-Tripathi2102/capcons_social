import {
  EventClient,
  type EventCallbackContext,
  EVENT_CLIENT_STATUS,
  WebSocketTransportAdapter,
} from "@/hooks/websockets";
import { API_URL } from "@/config/constants";
import type {
  DeletePayload,
  EditMsgPayload,
  MsgPayload,
  ReadPayload,
} from "@/hooks/api/chat/types";
import { generateUUID } from "@/lib/utils";
import { getNonceFn } from "@/hooks/api/chat/queries";

export interface AppRealtimeEventMap {
  "chat.message.send": MsgPayload;
  "chat.message.edit": EditMsgPayload;
  "chat.message.read": ReadPayload;
  "chat.message.delete": DeletePayload;
}

type EventName = keyof AppRealtimeEventMap;
type EventHandler<TEvent extends EventName> = (
  payload: AppRealtimeEventMap[TEvent],
  context: EventCallbackContext<AppRealtimeEventMap, TEvent>,
) => Promise<void> | void;

const SINGLETON_KEY = "chat-app";
const TRANSPORT_NAME = "ws";
const RECONNECT_DELAYS_MS = [1000, 2000, 5000, 10000] as const;

let client: EventClient<AppRealtimeEventMap> | null = null;
let connectingPromise: Promise<EventClient<AppRealtimeEventMap>> | null = null;
let pendingWsUrl: string | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectAttempt = 0;
let shouldAutoReconnect = true;
let observerId: string | null = null;
const clientReadyListeners = new Set<() => void>();

function notifyClientReady() {
  clientReadyListeners.forEach((listener) => {
    listener();
  });
}

function clearReconnectTimer() {
  if (!reconnectTimer) {
    return;
  }

  clearTimeout(reconnectTimer);
  reconnectTimer = null;
}

function getReconnectDelay() {
  return RECONNECT_DELAYS_MS[
    Math.min(reconnectAttempt, RECONNECT_DELAYS_MS.length - 1)
  ];
}

function normalizeWsUrl(input: string) {
  if (input.startsWith("ws")) return input;

  const httpUrl = input.startsWith("http") ? input : `${API_URL}${input}`;

  const url = new URL(httpUrl);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

  return url.toString();
}

function ensureClient() {
  if (client) {
    return client;
  }

  client = EventClient.getInstance<AppRealtimeEventMap>({
    singletonKey: SINGLETON_KEY,
    batch: { maxSize: 20, wait: 40 },
    dispatchQueue: { concurrency: 6 },
  });

  client.registerTransport(
    new WebSocketTransportAdapter<AppRealtimeEventMap>(TRANSPORT_NAME, {
      url: async () => {
        const nextWsUrl = pendingWsUrl ?? (await generateNonce());
        pendingWsUrl = null;
        return normalizeWsUrl(nextWsUrl);
      },
    }),
  );

  client.useTransport(TRANSPORT_NAME);

  if (!observerId) {
    observerId = client.observe({
      onConnect: async () => {
        reconnectAttempt = 0;
        clearReconnectTimer();
        notifyClientReady();
      },
      onDisconnect: async () => {
        if (!shouldAutoReconnect || reconnectTimer) {
          return;
        }

        const nextDelay = getReconnectDelay();

        reconnectTimer = setTimeout(() => {
          reconnectTimer = null;
          reconnectAttempt += 1;

          void initializeRealtimeClient().catch(() => {
            if (shouldAutoReconnect) {
              const nextClient = getRealtimeClient();

              if (nextClient?.getStatus() !== EVENT_CLIENT_STATUS.connected) {
                clearReconnectTimer();
                const retryDelay = getReconnectDelay();

                reconnectTimer = setTimeout(() => {
                  reconnectTimer = null;
                  void initializeRealtimeClient().catch(() => {});
                }, retryDelay);
              }
            }
          });
        }, nextDelay);
      },
    });
  }

  return client;
}

export async function initializeRealtimeClient(initialWsUrl?: string) {
  shouldAutoReconnect = true;
  if (initialWsUrl) {
    pendingWsUrl = initialWsUrl;
  }
  const nextClient = ensureClient();

  if (nextClient.getStatus() === EVENT_CLIENT_STATUS.connected) {
    notifyClientReady();
    return nextClient;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  connectingPromise = (async () => {
    await nextClient.connect();
    return nextClient;
  })();

  try {
    return await connectingPromise;
  } catch (error) {
    throw new Error(
      error instanceof Error
        ? `WebSocket connection failed: ${error.message}`
        : "WebSocket connection failed",
    );
  } finally {
    connectingPromise = null;
  }
}

export function getRealtimeClient() {
  return client;
}

export function isRealtimeClientConnected() {
  return client?.getStatus() === EVENT_CLIENT_STATUS.connected;
}

export function subscribeRealtimeClientReady(listener: () => void) {
  if (isRealtimeClientConnected()) {
    listener();
  }

  clientReadyListeners.add(listener);

  return () => {
    clientReadyListeners.delete(listener);
  };
}

function subscribe<TEvent extends EventName>(
  event: TEvent,
  currentClient: EventClient<AppRealtimeEventMap>,
  handler: EventHandler<TEvent>,
) {
  return currentClient.subscribe(event, handler).unsubscribe;
}

export function listenMessages(
  currentClient: EventClient<AppRealtimeEventMap>,
  handler: EventHandler<"chat.message.send">,
) {
  return subscribe("chat.message.send", currentClient, handler);
}

export function listenReads(
  currentClient: EventClient<AppRealtimeEventMap>,
  handler: EventHandler<"chat.message.read">,
) {
  return subscribe("chat.message.read", currentClient, handler);
}

export function listenEdits(
  currentClient: EventClient<AppRealtimeEventMap>,
  handler: EventHandler<"chat.message.edit">,
) {
  return subscribe("chat.message.edit", currentClient, handler);
}

export function listenDeletes(
  currentClient: EventClient<AppRealtimeEventMap>,
  handler: EventHandler<"chat.message.delete">,
) {
  return subscribe("chat.message.delete", currentClient, handler);
}

export async function retryConnectionWithDifferentNonce(
  currentClient: EventClient<AppRealtimeEventMap>,
) {
  clearReconnectTimer();
  shouldAutoReconnect = false;
  pendingWsUrl = await generateNonce();
  await currentClient.disconnect();
  shouldAutoReconnect = true;
  return initializeRealtimeClient();
}

export function createChatSender(
  currentClient: EventClient<AppRealtimeEventMap>,
  context: {
    senderId: string;
    roomId: string;
    defaultTo?: string;
  },
) {
  return async function sendMessage(input: {
    content: string;
    to?: string;
    type?: "dm" | "group";
    object_links?: string[];
    sender_msg_id?: string;
  }) {
    if (currentClient.getStatus() !== EVENT_CLIENT_STATUS.connected) {
      await currentClient.connect();
    }

    const base = {
      from: context.senderId,
      room_id: context.roomId,
      content: input.content,
      object_links: input.object_links ?? [],
      sender_msg_id: input.sender_msg_id ?? generateUUID(),
    };

    const type = input.type ?? "dm";
    let payload: MsgPayload;

    if (type === "dm") {
      payload = {
        ...base,
        type: "dm",
        to: input.to ?? context.defaultTo ?? "",
      };
    } else {
      payload = {
        ...base,
        type: "group",
      };
    }

    return currentClient.emit("chat.message.send", payload, {
      immediate: true,
    });
  };
}

export async function markRead(
  currentClient: EventClient<AppRealtimeEventMap>,
  payload: ReadPayload,
) {
  return currentClient.emit("chat.message.read", payload, { immediate: true });
}

export async function editMessage(
  currentClient: EventClient<AppRealtimeEventMap>,
  payload: EditMsgPayload,
) {
  return currentClient.emit("chat.message.edit", payload, { immediate: true });
}

export async function deleteMessages(
  currentClient: EventClient<AppRealtimeEventMap>,
  payload: DeletePayload,
) {
  return currentClient.emit("chat.message.delete", payload, {
    immediate: true,
  });
}

export function disconnectRealtimeClient() {
  shouldAutoReconnect = false;
  clearReconnectTimer();
  void client?.disconnect();
}

export async function generateNonce() {
  const res = await getNonceFn();
  return res.ws_url;
}
