import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import React from "react";

export function EmptyChatInbox({
  type,
  mode = "inbox",
}: {
  type: "user" | "circle";
  mode?: "window" | "inbox";
}) {
  return (
    <div className="flex items-center justify-center h-full w-full p-4">
      <div className="flex flex-col text-center items-center">
        <span className="text-xs md:text-sm font-medium">
          {mode === "inbox" && "Empty inbox"}
          {mode === "window" && "Select chat"}
        </span>
        <span className={cn("text-xs text-muted-foreground", mode==="window" && "max-w-56")}>
          {mode === "inbox" && type === "user" && "Start a conversation with someone"}
          {mode === "inbox" && type === "circle" && "Start a conversation in a circle"}
          {mode === "window" && type === "user" && "Choose from your existing conversations or start a new one."}
          {mode === "window" && type === "circle" && "Choose from your existing circles or start a new circle chat."}
        </span>
        <Button className="rounded-full mt-2 text-xs! w-fit!">New chat</Button>
      </div>
    </div>
  );
}
