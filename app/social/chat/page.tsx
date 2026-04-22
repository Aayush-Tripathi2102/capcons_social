"use client";

import { EmptyChatInbox } from "./_components/EmptyChatInbox";

export default function ChatPage() {
  return (
    <div className="h-full w-full">
      <EmptyChatInbox type="user" mode="window" />
    </div>
  );
}
