import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";

import type { ChatMessage } from "@/app/social/chat/_data/chatData";
import { isChatRouteActive } from "@/app/social/chat/_components/hooks/chatRoute";
import {
  getRealtimeClient,
  listenDeletes,
  listenEdits,
  listenMessages,
  listenReads,
  markRead,
  subscribeRealtimeClientReady,
} from "@/app/social/chat/_components/hooks/realtimeClient";
import { localStorageService } from "@/lib/localStorage";
import type { TChatListData } from "@/hooks/api/chat/types";
import {
  patchDeleteMessageCache,
  patchEditMessageCache,
  patchIncomingMessageCache,
  patchReadReceiptCache,
} from "./chatCache";

export function useChatRealtimeBridge() {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const activeUserId = useMemo(
    () => localStorageService.getActiveUserId() ?? "",
    [],
  );
  const [clientReadyVersion, setClientReadyVersion] = useState(0);

  useEffect(() => {
    return subscribeRealtimeClientReady(() => {
      setClientReadyVersion((version) => version + 1);
    });
  }, []);

  useEffect(() => {
    const client = getRealtimeClient();

    if (!client) {
      return;
    }

    const isActive = (latestChatMessage: TChatListData) => isChatRouteActive(latestChatMessage, pathname);

    // ============================================================================
    // Realtime Cache Synchronization Listeners
    // ============================================================================
    // These listeners subscribe to incoming WebSocket events and immediately 
    // patch the active React Query cache for the open chat thread. This ensures 
    // the UI updates instantly (optimistic-like) without needing to refetch 
    // the entire message list from the server when an event occurs.
    
    // Listens for new incoming messages and patch the chat list and thread cache.
    const offMessage = listenMessages(client, (payload) => {
      void patchIncomingMessageCache(queryClient, payload, {
        activeUserId,
        isActiveThread: isActive,
      });
    });

    // Listens for read receipts and updates the "seen" status of messages.
    const offRead = listenReads(client, (payload) => {
      patchReadReceiptCache(queryClient, payload, activeUserId);
    });

    // Listens for message edits and updates the content of the specific message.
    const offEdit = listenEdits(client, (payload) => {
      patchEditMessageCache(queryClient, payload);
    });
    
    // Listens for message deletions and removes/tombstones the message from the cache.
    const offDelete = listenDeletes(client, (payload) => {
      patchDeleteMessageCache(queryClient, payload);
    });

    return () => {
      offMessage();
      offRead();
      offEdit();
      offDelete();
    };
  }, [activeUserId, clientReadyVersion, pathname, queryClient]);
}

export function useActiveChatMessagesReadReceipt({
  apiMessages,
  currentUserId,
  isRealtimeReady,
  roomId,
}: {
  apiMessages: ChatMessage[];
  currentUserId: string;
  isRealtimeReady: boolean;
  roomId: string;
}) {
  const lastHistoryReadAckRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isRealtimeReady) {
      return;
    }

    const client = getRealtimeClient();

    if (!client) {
      return;
    }

    const latestUnreadHistoryMessage = [...apiMessages]
      .reverse()
      .find(
        (message) =>
          message.senderId !== currentUserId && message.status !== "read",
      );

    if (!latestUnreadHistoryMessage) {
      return;
    }

    const ackKey = `${roomId}:${latestUnreadHistoryMessage.id}`;

    if (lastHistoryReadAckRef.current === ackKey) {
      return;
    }

    lastHistoryReadAckRef.current = ackKey;

    void markRead(client, {
      ack_type: "ackread",
      room_id: roomId,
      to: latestUnreadHistoryMessage.senderId,
    });
  }, [apiMessages, currentUserId, isRealtimeReady, roomId]);
}
