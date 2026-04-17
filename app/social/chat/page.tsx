import React from "react";
import { EmptyChatInbox } from "./_components/EmptyChatInbox";

export default function page() {
  return (
    <div className="h-full w-full">
      <EmptyChatInbox type="user" mode="window" />
    </div>
  );
}
