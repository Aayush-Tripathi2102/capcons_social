"use client";
import { Button } from "@/components/ui/button";
import { API_ENDPOINTS, API_URL } from "@/config/constants";
import {
  useCreateDM,
  useGetNonce,
  useGetWebsocketConnectUrl,
} from "@/hooks/api/chat/queries";
import {
  EventClient,
  WebSocketTransportAdapter,
} from "@/hooks/artifacts/realtime-event-client/src";
import { localStorageService } from "@/lib/localStorage";
import { generateUUID } from "@/lib/utils";
import { uuid } from "@tanstack/react-form";
import React from "react";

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

export default function TestPage() {
  const [connectClient, setConnectClient] = React.useState<boolean>(false);
  const clientRef = React.useRef<EventClient<AppRealtimeEventMap> | null>(null);
  const roomIdRef = React.useRef<string | null>(null);
  const { mutateAsync: getNonce } = useGetNonce();
//   const { mutateAsync: getWebsocketConnectUrl } = useGetWebsocketConnectUrl();
  const { mutateAsync: sendMessage } = useCreateDM();

  const handleConnect = async () => {
    const nonce = await getNonce();
    // const websocketConnectUrl = await getWebsocketConnectUrl(nonce.nonce);
    const client = createExampleClient(`${API_URL}${nonce.ws_url}`);
    clientRef.current = client;
    await client.connect();
    const dm = await sendMessage({
      creator_id: localStorageService.getActiveUserId()!,
      recipient_id: "67f378a1acdc9db158304c7c",
    });
    roomIdRef.current = dm.room_id;
    const sid = generateUUID();
    console.log(sid);
    await client.emit("chat.message.send", {
      from: localStorageService.getActiveUserId()!,
      content: "Hello",
      object_links: [],
      sender_msg_id: sid,
      type: "dm",
      to: "67f378a1acdc9db158304c7c",
      room_id: dm.room_id,
    });
    setConnectClient(true);
    return client;
  };

  const handleSend = async () => {
    if (!connectClient || !clientRef.current) {
      await handleConnect();
    }
    const sid = generateUUID();
    console.log(sid);
    await clientRef.current!.emit("chat.message.send", {
      from: localStorageService.getActiveUserId()!,
      content: "Hello",
      object_links: [],
      sender_msg_id: sid,
      type: "dm",
      to: "67f378a1acdc9db158304c7c",
      room_id: roomIdRef.current!,
    });
  };

  return (
    <div className="flex items-center justify-center w-full flex-col gap-2">
      <div>TestPage</div>
      <Button onClick={handleConnect}>Connect</Button>

      <Button onClick={handleSend}>Send</Button>
    </div>
  );
}
