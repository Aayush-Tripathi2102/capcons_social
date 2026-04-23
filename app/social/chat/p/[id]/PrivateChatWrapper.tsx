"use client";

import React from "react";
import { ChatThread } from "../../_components/ChatThread";
import { useChatHook } from "../../_components/hooks/useChatHook";

export default function PrivateChatWrapper({ userId }: { userId: string }) {
  const { roomId, isRealtimeReady, realtimeError } = useChatHook(userId);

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
