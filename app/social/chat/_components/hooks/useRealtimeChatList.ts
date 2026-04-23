"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { localStorageService } from "@/lib/localStorage";
import type {
  DeletePayload,
  EditMsgPayload,
  MsgPayload,
  ReadPayload,
  TChatListData,
  TChatListResponse,
} from "@/hooks/api/chat";
import { feedQueryKeys, useGetChatList } from "@/hooks/api/chat/queries";
import {
  getRealtimeClient,
  listenDeletes,
  listenEdits,
  listenMessages,
  listenReads,
  subscribeRealtimeClientReady,
} from "./realtimeClient";

type ChatListTab = "dm" | "room";

export function getChatListHref(thread: TChatListData) {
  return thread.type === "dm"
    ? `/social/chat/p/${thread.target_id}`
    : `/social/chat/c/${thread.room_id}`;
}

function isThreadActive(thread: TChatListData, pathname: string) {
  return pathname === getChatListHref(thread);
}

function isPayloadRelevantForTab(tab: ChatListTab, payload: MsgPayload) {
  if (tab === "dm") {
    return payload.type === "dm";
  }

  return payload.type === "group";
}

function moveThreadToTop(
  threads: TChatListData[],
  index: number,
  nextThread: TChatListData,
) {
  const nextThreads = [...threads];
  nextThreads.splice(index, 1);
  nextThreads.unshift(nextThread);
  return nextThreads;
}

function clearActiveThreadUnread(threads: TChatListData[], pathname: string) {
  let hasChanges = false;

  const nextThreads = threads.map((thread) => {
    if (!isThreadActive(thread, pathname) || thread.unread_count === 0) {
      return thread;
    }

    hasChanges = true;
    return {
      ...thread,
      unread_count: 0,
    };
  });

  return hasChanges ? nextThreads : threads;
}

function getCounterpartId(payload: MsgPayload, activeUserId: string) {
  if (payload.type !== "dm") {
    return "";
  }

  return payload.from === activeUserId ? payload.to : payload.from;
}

function findMatchingThreadIndex(
  threads: TChatListData[],
  payload: MsgPayload,
  activeUserId: string,
) {
  const roomMatchIndex = threads.findIndex(
    (thread) => thread.room_id === payload.room_id,
  );

  if (roomMatchIndex !== -1) {
    return roomMatchIndex;
  }

  if (payload.type !== "dm") {
    return -1;
  }

  const counterpartId = getCounterpartId(payload, activeUserId);
  return threads.findIndex((thread) => thread.target_id === counterpartId);
}

export function applyIncomingMessageToChatList(
  threads: TChatListData[],
  payload: MsgPayload,
  activeUserId: string,
  pathname: string,
  tab: ChatListTab,
) {
  if (!isPayloadRelevantForTab(tab, payload)) {
    return threads;
  }

  const matchedIndex = findMatchingThreadIndex(threads, payload, activeUserId);

  if (matchedIndex === -1) {
    return threads;
  }

  const matchedThread = threads[matchedIndex];
  const isIncoming = payload.from !== activeUserId;
  const nextThread: TChatListData = {
    ...matchedThread,
    latest_message: payload.content,
    latest_message_id: payload._id ?? payload.sender_msg_id,
    room_id: payload.room_id || matchedThread.room_id,
    has_delete: Boolean(payload.deleted_by_sender),
    has_media: Boolean(payload.object_links?.length),
    unread_count:
      isIncoming && !isThreadActive(matchedThread, pathname)
        ? matchedThread.unread_count + 1
        : 0,
  };

  return moveThreadToTop(threads, matchedIndex, nextThread);
}

export function applyReadToChatList(
  threads: TChatListData[],
  payload: ReadPayload,
) {
  let hasChanges = false;

  const nextThreads = threads.map((thread) => {
    if (thread.room_id !== payload.room_id || thread.unread_count === 0) {
      return thread;
    }

    hasChanges = true;
    return {
      ...thread,
      unread_count: 0,
    };
  });

  return hasChanges ? nextThreads : threads;
}

export function applyEditToChatList(
  threads: TChatListData[],
  payload: EditMsgPayload,
) {
  return threads.map((thread) =>
    thread.latest_message_id === payload.message_id
      ? {
          ...thread,
          latest_message: payload.content,
          has_delete: false,
        }
      : thread,
  );
}

export function applyDeleteToChatList(
  threads: TChatListData[],
  payload: DeletePayload,
) {
  const deletedIds = new Set(payload.message_ids);

  return threads.map((thread) => {
    if (payload.room_id) {
      return thread.room_id === payload.room_id
        ? {
            ...thread,
            latest_message: "",
            has_delete: true,
            has_media: false,
          }
        : thread;
    }

    return deletedIds.has(thread.latest_message_id)
      ? {
          ...thread,
          latest_message: "",
          has_delete: true,
          has_media: false,
        }
      : thread;
  });
}

export function useRealtimeChatList(tab: ChatListTab) {
  const { data: chatList } = useGetChatList(tab);
  console.log("chat list", chatList);
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const activeUserId = useMemo(
    () => localStorageService.getActiveUserId() ?? "",
    [],
  );
  const baseThreads = useMemo(() => chatList?.data ?? [], [chatList]);
  const [threads, setThreads] = useState<TChatListData[]>([]);
  const [clientReadyVersion, setClientReadyVersion] = useState(0);
  const visibleThreads = useMemo(
    () =>
      clearActiveThreadUnread(threads.length ? threads : baseThreads, pathname),
    [baseThreads, pathname, threads],
  );

  useEffect(() => {
    return subscribeRealtimeClientReady(() => {
      setClientReadyVersion((version) => version + 1);
    });
  }, []);

  useEffect(() => {
    const nextThreads = clearActiveThreadUnread(baseThreads, pathname);

    if (nextThreads === baseThreads) {
      return;
    }

    queryClient.setQueryData<TChatListResponse>(
      feedQueryKeys.getChatList(tab),
      (previousData) =>
        previousData
          ? {
              ...previousData,
              data: nextThreads,
            }
          : previousData,
    );
  }, [baseThreads, pathname, queryClient, tab]);

  useEffect(() => {
    const client = getRealtimeClient();

    if (!client) {
      return;
    }

    const offMessage = listenMessages(client, (payload: MsgPayload) => {
      setThreads((previousThreads) => {
        const sourceThreads = clearActiveThreadUnread(
          previousThreads.length ? previousThreads : baseThreads,
          pathname,
        );
        const nextThreads = applyIncomingMessageToChatList(
          sourceThreads,
          payload,
          activeUserId,
          pathname,
          tab,
        );

        if (nextThreads !== sourceThreads) {
          queryClient.setQueryData<TChatListResponse>(
            feedQueryKeys.getChatList(tab),
            (previousData) =>
              previousData
                ? {
                    ...previousData,
                    data: nextThreads,
                  }
                : previousData,
          );
        }

        return nextThreads === sourceThreads ? previousThreads : nextThreads;
      });
    });

    const offRead = listenReads(client, (payload: ReadPayload) => {
      setThreads((previousThreads) => {
        const sourceThreads = clearActiveThreadUnread(
          previousThreads.length ? previousThreads : baseThreads,
          pathname,
        );
        const nextThreads = applyReadToChatList(sourceThreads, payload);

        if (nextThreads !== sourceThreads) {
          queryClient.setQueryData<TChatListResponse>(
            feedQueryKeys.getChatList(tab),
            (previousData) =>
              previousData
                ? {
                    ...previousData,
                    data: nextThreads,
                  }
                : previousData,
          );
        }

        return nextThreads === sourceThreads ? previousThreads : nextThreads;
      });
    });

    const offEdit = listenEdits(client, (payload: EditMsgPayload) => {
      setThreads((previousThreads) => {
        const sourceThreads = clearActiveThreadUnread(
          previousThreads.length ? previousThreads : baseThreads,
          pathname,
        );
        const nextThreads = applyEditToChatList(sourceThreads, payload);

        if (nextThreads !== sourceThreads) {
          queryClient.setQueryData<TChatListResponse>(
            feedQueryKeys.getChatList(tab),
            (previousData) =>
              previousData
                ? {
                    ...previousData,
                    data: nextThreads,
                  }
                : previousData,
          );
        }

        return nextThreads === sourceThreads ? previousThreads : nextThreads;
      });
    });

    const offDelete = listenDeletes(client, (payload: DeletePayload) => {
      console.log("delete payload", payload);
      setThreads((previousThreads) => {
        const sourceThreads = clearActiveThreadUnread(
          previousThreads.length ? previousThreads : baseThreads,
          pathname,
        );
        console.log("source threads", sourceThreads);
        const nextThreads = applyDeleteToChatList(sourceThreads, payload);
        console.log("next threads", nextThreads);
        if (nextThreads !== sourceThreads) {
          queryClient.setQueryData<TChatListResponse>(
            feedQueryKeys.getChatList(tab),
            (previousData) =>
              previousData
                ? {
                    ...previousData,
                    data: nextThreads,
                  }
                : previousData,
          );
        }

        return nextThreads === sourceThreads ? previousThreads : nextThreads;
      });
    });

    return () => {
      offMessage();
      offRead();
      offEdit();
      offDelete();
    };
  }, [
    activeUserId,
    baseThreads,
    clientReadyVersion,
    pathname,
    queryClient,
    tab,
  ]);

  return {
    threads: visibleThreads,
  };
}
