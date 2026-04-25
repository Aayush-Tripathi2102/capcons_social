"use client";

import type { TChatListData } from "@/hooks/api/chat";

export function getChatListHref(thread: TChatListData) {
  return thread.type === "dm"
    ? `/social/chat/p/${thread.target_id}`
    : `/social/chat/c/${thread.room_id}`;
}

export function isChatRouteActive(thread: TChatListData, pathname: string) {
  const currentHref = getChatListHref(thread);
  if (pathname === currentHref) {
    return true;
  }

  return false;
}
