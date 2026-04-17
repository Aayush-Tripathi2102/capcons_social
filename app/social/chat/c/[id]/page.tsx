import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import React from "react";

export default function CircleChatPage() {
  return (
    <div className="h-full w-full">
      <EmptyChatInbox type="circle" mode="window" />
    </div>
  );
}
