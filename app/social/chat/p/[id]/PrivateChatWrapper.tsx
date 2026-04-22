"use client";

import React, { useEffect, useState } from "react";
import { ChatThread } from "../../_components/ChatThread";
import { useCreateDM } from "@/hooks/api/chat/queries";
import { initializeRealtimeClient } from "../../_components/realtimeClient";
import { localStorageService } from "@/lib/localStorage";

export default function PrivateChatWrapper({ userId }: { userId: string }) {
  const { mutateAsync: createDm } = useCreateDM();
  const [roomId, setRoomId] = useState<string | null>(null);
  const [isRealtimeReady, setIsRealtimeReady] = useState(false);
  const [realtimeError, setRealtimeError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setRoomId(null);
      setIsRealtimeReady(false);
      setRealtimeError(null);

      try {
        const currentUserId = localStorageService.getActiveUserId() ?? "";
        const room = await createDm({
          creator_id: currentUserId,
          recipient_id: userId,
        });

        if (cancelled) {
          return;
        }

        setRoomId(room.room_id);


        if (cancelled) {
          return;
        }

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
  }, [createDm, userId]);

  return (
    <div className="h-full w-full">
      <ChatThread
        threadType="user"
        userId={userId}
        roomId={roomId}
        isRealtimeReady={isRealtimeReady}
        realtimeError={realtimeError}
      />
    </div>
  );
}
