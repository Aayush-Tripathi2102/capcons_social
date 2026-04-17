import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import React from "react";

export default function PrivateChat() {
  return (
    <div className="h-full w-full">
      <EmptyChatInbox type="user" mode="window" />
    </div>
  );
}
