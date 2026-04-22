import { EventClient } from "./client";
import { WebSocketTransportAdapter } from "./transports/websocket";

type BaseMessage = {
  from: string;
  content: string;
  object_links: string[];
  sender_msg_id: string;
};

type DMMessage = BaseMessage & {
  type: "dm";
  to: string;
  room_id: string;
};

type GroupMessage = BaseMessage & {
  type: "group";
  room_id: string;
};

type MsgPayload = DMMessage | GroupMessage;

type EditMsgPayload = {
  message_id: string;
  content: string;
};

type ReadPayload = {
  ack_type: "ackread";
  room_id: string;
  to: string;
};

type DeletePayload = {
  message_ids: string[];
};

type SocketEvent =
  | {
      type: "msg";
      payload: MsgPayload;
    }
  | {
      type: "editmsg";
      payload: EditMsgPayload;
    }
  | {
      type: "read";
      payload: ReadPayload;
    }
  | {
      type: "delmsg";
      payload: DeletePayload;
    };

export interface AppRealtimeEventMap {
  "chat.message.send": MsgPayload;
  "chat.message.received": MsgPayload;
  "chat.message.edit": EditMsgPayload;
  "chat.message.read": ReadPayload;
  "chat.message.delete": DeletePayload;
  "notification.created": {
    id: string;
    title: string;
    body: string;
    channel: "system" | "commerce" | "social";
  };
}

export function createExampleClient(socketUrl: string) {
  const client = EventClient.getInstance<AppRealtimeEventMap>({
    singletonKey: "app-realtime",
    batch: {
      maxSize: 20,
      wait: 40,
    },
    dispatchQueue: {
      concurrency: 6,
    },
  });

  client.registerTransport(
    new WebSocketTransportAdapter<AppRealtimeEventMap>("ws", {
      url: socketUrl,
    }),
  );

  return client;
}

const client = createExampleClient("ws://localhost:8080");

await client.connect();
