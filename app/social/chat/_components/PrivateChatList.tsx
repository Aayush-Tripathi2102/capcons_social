import { demoPrivateChatThreads } from "@/app/social/chat/_data/chatData";
import React, { memo } from "react";
import { ChatListCard } from "./ChatListCard";

function PrivateChatList() {
  return (
    <div className="flex h-full min-h-0 flex-col gap-1.5">
      {demoPrivateChatThreads.map((thread) => (
        <ChatListCard key={thread.id} thread={thread} />
      ))}
    </div>
  );
}

export default memo(PrivateChatList);
