"use client";
import {
  demoCircleChatThreads,
  demoPrivateChatThreads,
} from "@/app/social/chat/_data/chatData";
import { Badge } from "@/components/ui/badge";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { MessagesSquare } from "lucide-react";
import React from "react";
import { EmptyChatInbox } from "./EmptyChatInbox";
import PrivateChatList from "./PrivateChatList";
import CircleChatList from "./CircleChatList";

export default function ChatSidebar() {
  const isPrivateChatEmpty = false;
  const isCircleChatEmpty = false;
  const privateUnreadCount = demoPrivateChatThreads.reduce(
    (count, thread) => count + thread.unreadCount,
    0,
  );
  const circleUnreadCount = demoCircleChatThreads.reduce(
    (count, thread) => count + thread.unreadCount,
    0,
  );
  return (
    <div className="pt-4 px-2.5 flex flex-col h-full gap-4">
      <div className="flex items-center justify-between shrink-0">
        <span className="text-sm md:text-base font-medium">Messages</span>
        <MessagesSquare className="size-4 md:size-5" />
      </div>
      <div className="shrink-0">
        <InputGroup>
          <InputGroupInput
            aria-label="Search"
            placeholder="Search…"
            type="search"
            className={"*:[input]:text-xs!"}
            size={"xs"}
          />
          <InputGroupAddon align="inline-end">
            <Kbd className="text-xs!">/</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <Tabs
        defaultValue="private"
        className="flex flex-col flex-1 min-h-0 gap-2"
      >
        <TabsList
          className={"w-full *:[button]:text-xs! *:[button]:h-6! shrink-0"}
        >
          <TabsTab value="private">
            Private
            <Badge
              className="not-in-data-active:text-muted-foreground"
              variant="outline"
            >
              {privateUnreadCount}
            </Badge>
          </TabsTab>
          <TabsTab value="circles">
            Circles
            <Badge
              className="not-in-data-active:text-muted-foreground"
              variant="outline"
            >
              {circleUnreadCount}
            </Badge>
          </TabsTab>
        </TabsList>
        <TabsPanel
          value="private"
          className="flex-1 min-h-0 overflow-y-auto scrollbar-hidden"
        >
          {isPrivateChatEmpty ? (
            <EmptyChatInbox type={"user"} />
          ) : (
            <PrivateChatList />
          )}
        </TabsPanel>
        <TabsPanel
          value="circles"
          className="flex-1 min-h-0 overflow-y-auto scrollbar-hidden"
        >
          {isCircleChatEmpty ? <EmptyChatInbox type={"circle"} /> : <CircleChatList />}
        </TabsPanel>
      </Tabs>
    </div>
  );
}
