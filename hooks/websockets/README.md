# Realtime Event Client Artifact

This artifact is a transport-agnostic, singleton-friendly realtime event client built for browser apps that need:

- typed event listeners with generic payload maps
- pluggable transports instead of a WebSocket-only design
- fast listener lookup via `Map`
- TanStack Pacer queueing, batching, and debouncing
- observer hooks for notifications, analytics, and lifecycle monitoring
- structured success and error callback contexts

## Folder Layout

```text
artifacts/realtime-event-client
├─ package.json
├─ tsconfig.json
├─ README.md
└─ src
   ├─ client.ts
   ├─ constants.ts
   ├─ errors.ts
   ├─ examples.ts
   ├─ index.ts
   ├─ types.ts
   └─ transports
      ├─ base.ts
      └─ websocket.ts
```

## Core Design

- `EventClient<TEventMap>` is the singleton entry point.
- `TransportAdapter<TEventMap>` defines the contract for WebSocket, service worker, push notification, or any future transport.
- `WebSocketTransportAdapter<TEventMap>` is the concrete implementation included now.
- Listener registries use nested `Map` instances for fast add/remove/lookup.
- TanStack Pacer primitives are used in three places:
  - `AsyncQueuer` for connect and disconnect sequencing
  - `AsyncQueuer` for inbound dispatch concurrency control
  - `AsyncBatcher` for outbound parallel batching
  - `AsyncDebouncer` for debounced emitters and optional debounced listeners

## Success And Error Callback Contract

Each listener can define:

- `onSuccess(payload, context)`
- `onError(error, context)`

The `context` includes:

- `event`
- `functionName`
- `listenerId`
- `sentPayload`
- `receivedPayload`
- `status`
- `message`
- `errorStatus`
- `errorMessage`
- `transportName`

This keeps listener-side notifications and diagnostics transport-neutral.

## Usage

```ts
import { EventClient, WebSocketTransportAdapter } from "./src";

interface RealtimeEventMap {
  "notification.created": {
    id: string;
    title: string;
    body: string;
    channel: "system" | "commerce" | "social";
  };
  "chat.keydown": {
    conversationId: string;
    userId: string;
    key: string;
  };
}

const client = EventClient.getInstance<RealtimeEventMap>({
  singletonKey: "main-realtime",
  batch: { wait: 40, maxSize: 20 },
  dispatchQueue: { concurrency: 6 },
});

client.registerTransport(
  new WebSocketTransportAdapter("ws", {
    url: async () => {
      const nonce = await fetch("/api/ws/nonce", {
        method: "POST",
        credentials: "include",
      }).then((response) => response.json());

      return nonce.ws_url;
    },
    reconnect: {
      enabled: true,
      maxAttempts: 10,
    },
  }),
);

client.subscribe(
  "notification.created",
  async (payload) => {
    console.log("notification", payload.title);
  },
  {
    handlerName: "showNotificationToast",
    onSuccess: async (_payload, context) => {
      console.log(context.event, context.status, context.message);
    },
    onError: async (error, context) => {
      console.error(error.status, error.message, context.functionName);
    },
  },
);

await client.connect();

await client.emit("notification.created", {
  id: "n-1",
  title: "Order packed",
  body: "Your order is ready to ship",
  channel: "commerce",
});

const emitKeydown = client.createDebouncedEmitter("chat.keydown", {
  wait: 300,
});

await emitKeydown({
  conversationId: "c-1",
  userId: "u-1",
  key: "typing",
});
```

## Service Worker Path

You asked for a transport-agnostic base because future notifications will come from more than chat. This implementation supports that direction directly:

- keep `EventClient` unchanged
- add a `ServiceWorkerTransportAdapter`
- normalize service worker messages into `EventEnvelope<TEventMap>`
- reuse the same listener, observer, batching, and error APIs

## Notes

- This artifact is browser-focused because the included transport uses native `WebSocket`.
- `@tanstack/pacer` is required. It is declared in this artifact's `package.json`.
- `EventClient.getInstance()` is keyed, so you can keep separate singleton channels for chat, notifications, or admin events if needed.
- `WebSocketTransportAdapter` accepts an async `url` resolver, so nonce-based handshakes can fetch a fresh URL on each connect or reconnect without recreating the `EventClient`.
