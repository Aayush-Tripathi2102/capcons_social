"use client";

import { useMemo } from "react";
import { usePathname } from "next/navigation";
import { useGetChatList } from "@/hooks/api/chat/queries";
import {
  clearActiveThreadUnread,
  type ChatListTab,
} from "@/hooks/api/chat/utils/chatListUpdater";
import { isChatRouteActive } from "./chatRoute";

export function useRealtimeChatList(tab: ChatListTab) {
  const { data: chatList } = useGetChatList(tab);
  const pathname = usePathname();
  const threads = useMemo(
    () =>
      clearActiveThreadUnread(chatList?.data ?? [], (thread) =>
        isChatRouteActive(thread, pathname),
      ),
    [chatList?.data, pathname],
  );

  return {
    threads,
  };
}
