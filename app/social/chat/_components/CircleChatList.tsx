"use client";

import React, { memo } from "react";
import { ChatListCard } from "./ChatListCard";
import { useRealtimeChatList } from "./hooks/useRealtimeChatList";

function CircleChatList() {
  const { threads } = useRealtimeChatList("room");

  console.log("circle threads", threads);
  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      {threads.map((thread) => (
        <ChatListCard
          key={thread.room_id || thread.target_id}
          thread={thread}
        />
      ))}
    </div>
  );
}

export default memo(CircleChatList);
