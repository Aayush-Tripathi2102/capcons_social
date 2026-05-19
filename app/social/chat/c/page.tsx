export const dynamic = "force-dynamic";
import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import React from "react";

export default function CircleMessagesPage() {
  return (
    <div className="h-full w-full">
      <EmptyChatInbox type="circle" mode="window" />
    </div>
  );
}
