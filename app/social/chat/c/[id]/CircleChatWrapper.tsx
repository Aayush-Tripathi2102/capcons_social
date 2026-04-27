"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ChatThread } from "../../_components/ChatThread";
import { useGetChatList } from "@/hooks/api/chat/queries";
import { initializeRealtimeClient } from "../../_components/hooks/realtimeClient";

export default function CircleChatWrapper({ roomId }: { roomId: string }) {
  const { data: circleChatList } = useGetChatList("room");
  const [isRealtimeReady, setIsRealtimeReady] = useState(false);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  const matchedThread = useMemo(
    () => circleChatList?.data.find((thread) => thread.room_id === roomId),
    [circleChatList, roomId],
  );

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setIsRealtimeReady(false);
      setRealtimeError(null);

      try {
        await initializeRealtimeClient();

        if (cancelled) {
          return;
        }

        setIsRealtimeReady(true);
      } catch (error) {
        if (cancelled) {
          return;
        }

        setRealtimeError(
          error instanceof Error ? error.message : "Failed to initialize chat",
        );
      }
    };

    void init();

    return () => {
      cancelled = true;
    };
  }, []);

  if (!matchedThread && !circleChatList) {
    return (
      <div className="flex h-full w-full items-center justify-center p-4">
        <span className="text-sm text-muted-foreground">Loading chat...</span>
      </div>
    );
  }
  return (
    <div className="h-full w-full">
      <ChatThread
        threadType="circle"
        roomId={roomId}
        targetIdOverride={matchedThread?.circle_id}
        otherParticipantOverride={
          matchedThread
            ? {
                id: matchedThread.circle_id ?? '',
                name: matchedThread.author_name,
                handle: matchedThread.target_id,
                avatarUrl: matchedThread.author_pfp,
              }
            : undefined
        }
        isRealtimeReady={isRealtimeReady}
        realtimeError={realtimeError}
      />
    </div>
  );
}
