import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type {
  ChatMessage,
  ChatMessageStatus,
} from "@/app/social/chat/_data/chatData";
import {
  createChatMediaFromObjectLinks,
  createChatLinkPreviewFromText,
} from "@/app/social/chat/_data/chatData";
import type {
  DeletePayload,
  EditMsgPayload,
  MsgPayload,
  ReadPayload,
  TChatHistoryResponse,
  TChatListData,
  TChatListResponse,
  TDeleteMessageMutationPayload,
  TEditMessageMutationPayload,
  TSendMsgPayload,
} from "@/hooks/api/chat/types";
import {
  applyDeleteToChatList,
  applyEditToChatList,
  applyIncomingMessageToChatList,
  applyReadToChatList,
  applySendToChatList,
  type ChatListTab,
} from "./chatListUpdater";
import {
  applyDeleteToChatMessages,
  applyEditToChatMessages,
  applyReadToChatMessages,
  doesChatMessageMatchId,
  mapRealtimeMessageToChatMessage,
  upsertChatMessage,
} from "./chatUtils";
import { feedQueryKeys, feedStandaloneKeys } from "./chatKeys";
import { localStorageService } from "@/lib/localStorage";

function updateChatListCache(
  queryClient: QueryClient,
  tab: ChatListTab,
  updater: (threads: TChatListData[]) => TChatListData[],
) {
  queryClient.setQueryData<TChatListResponse>(
    feedQueryKeys.getChatList(tab),
    (previousData) =>
      previousData
        ? {
            ...previousData,
            data: updater(previousData.data),
          }
        : previousData,
  );
}

function matchesHistoryQuery(queryKey: readonly unknown[], roomId?: string) {
  return (
    Array.isArray(queryKey) &&
    queryKey[0] === feedStandaloneKeys.getChatHistory &&
    (!roomId || queryKey[1] === roomId)
  );
}

function getHistorySnapshots(queryClient: QueryClient, roomId?: string) {
  return queryClient.getQueriesData<InfiniteData<TChatHistoryResponse>>({
    predicate: (query) => matchesHistoryQuery(query.queryKey, roomId),
  });
}

// Update chat history queries
export function updateHistoryQueries(
  queryClient: QueryClient,
  updater: (
    previousData: InfiniteData<TChatHistoryResponse>,
  ) => InfiniteData<TChatHistoryResponse>,
  roomId?: string,
) {
  queryClient.setQueriesData<InfiniteData<TChatHistoryResponse>>(
    {
      predicate: (query) => matchesHistoryQuery(query.queryKey, roomId),
    },
    (previousData) => (previousData ? updater(previousData) : previousData),
  );
}

// Check if message already exists in chat history
function hasMatchingMessage(
  messages: ChatMessage[],
  nextMessage: ChatMessage,
) {
  return messages.some(
    (message) =>
      doesChatMessageMatchId(message, nextMessage.id) ||
      (nextMessage.serverMessageId
        ? doesChatMessageMatchId(message, nextMessage.serverMessageId)
        : false),
  );
}

// Upsert message in chat history
export function upsertHistoryMessage(
  previousData: InfiniteData<TChatHistoryResponse>,
  nextMessage: ChatMessage,
) {
  if (!previousData.pages.length) {
    return previousData;
  }

  let matchedExistingMessage = false;

  const pages = previousData.pages.map((page) => {
    const currentMessages = page.data.messages || [];

    if (!hasMatchingMessage(currentMessages, nextMessage)) {
      return page;
    }

    matchedExistingMessage = true;
    return {
      ...page,
      data: {
        ...page.data,
        messages: upsertChatMessage(currentMessages, nextMessage),
      },
    };
  });

  if (matchedExistingMessage) {
    return {
      ...previousData,
      pages,
    };
  }

  const [firstPage, ...restPages] = pages;
  return {
    ...previousData,
    pages: [
      {
        ...firstPage,
        data: {
          ...firstPage.data,
          messages: upsertChatMessage(
            firstPage.data.messages || [],
            nextMessage,
          ),
        },
      },
      ...restPages,
    ],
  };
}

// Update messages in chat history
export function updateHistoryMessages(
  previousData: InfiniteData<TChatHistoryResponse>,
  updater: (messages: ChatMessage[]) => ChatMessage[],
  options?: {
    updateUnreadCount?: (currentUnreadCount: number) => number;
  },
) {
  let hasChanges = false;

  const pages = previousData.pages.map((page) => {
    const currentMessages = page.data.messages || [];
    const nextMessages = updater(currentMessages);
    const nextUnreadCount = options?.updateUnreadCount
      ? options.updateUnreadCount(page.data.unread_count)
      : page.data.unread_count;

    if (
      nextMessages === currentMessages &&
      nextUnreadCount === page.data.unread_count
    ) {
      return page;
    }

    hasChanges = true;
    return {
      ...page,
      data: {
        ...page.data,
        messages: nextMessages,
        unread_count: nextUnreadCount,
      },
    };
  });

  return hasChanges
    ? {
        ...previousData,
        pages,
      }
    : previousData;
}

export async function patchIncomingMessageCache(
  queryClient: QueryClient,
  payload: MsgPayload,
  context: {
    activeUserId: string;
    isActiveThread: (thread: TChatListData) => boolean;
  },
) {
  const tab: ChatListTab = payload.type === "dm" ? "dm" : "room";
  const nextMessage = await mapRealtimeMessageToChatMessage(
    payload,
    context.activeUserId,
  );

  updateChatListCache(queryClient, tab, (threads) =>
    applyIncomingMessageToChatList(
      threads,
      payload,
      context.activeUserId,
      context.isActiveThread,
      tab,
    ),
  );

  updateHistoryQueries(
    queryClient,
    (previousData) => upsertHistoryMessage(previousData, nextMessage),
    payload.room_id,
  );
}

export function patchReadReceiptCache(
  queryClient: QueryClient,
  payload: ReadPayload,
  activeUserId: string,
) {
  updateChatListCache(queryClient, "dm", (messages) =>
    applyReadToChatList(messages, payload),
  );

  updateChatListCache(queryClient, "room", (messages) =>
    applyReadToChatList(messages, payload),
  );

  updateHistoryQueries(
    queryClient,
    (previousData) =>
      updateHistoryMessages(
        previousData,
        (messages) => applyReadToChatMessages(messages, activeUserId),
        {
          updateUnreadCount: () => 0,
        },
      ),
    payload.room_id,
  );
}

export function patchEditMessageCache(
  queryClient: QueryClient,
  payload: EditMsgPayload,
) {
  updateChatListCache(queryClient, "dm", (threads) =>
    applyEditToChatList(threads, {
      tab: "dm",
      room_id: "",
      message_id: payload.message_id,
      content: payload.content,
    }),
  );
  updateChatListCache(queryClient, "room", (threads) =>
    applyEditToChatList(threads, {
      tab: "room",
      room_id: "",
      message_id: payload.message_id,
      content: payload.content,
    }),
  );

  updateHistoryQueries(queryClient, (previousData) =>
    updateHistoryMessages(previousData, (messages) =>
      applyEditToChatMessages(messages, payload),
    ),
  );
}

export function patchDeleteMessageCache(
  queryClient: QueryClient,
  payload: DeletePayload,
) {
  const tab: ChatListTab = payload.type === "dm" ? "dm" : "room";
  const deletedIds = new Set(payload.message_ids);

  updateChatListCache(queryClient, tab, (threads) =>
    applyDeleteToChatList(threads, {
      tab,
      room_id: payload.room_id,
      message_ids: payload.message_ids,
    }),
  );

  updateHistoryQueries(
    queryClient,
    (previousData) =>
      updateHistoryMessages(previousData, (messages) =>
        applyDeleteToChatMessages(messages, deletedIds),
      ),
    payload.room_id,
  );
}

export function patchMessageStatusCache(
  queryClient: QueryClient,
  payload: {
    room_id: string;
    message_id: string;
    status: ChatMessageStatus;
  },
) {
  updateHistoryQueries(
    queryClient,
    (previousData) =>
      updateHistoryMessages(previousData, (messages) => {
        let hasChanges = false;
        const nextMessages = messages.map((message) => {
          if (!doesChatMessageMatchId(message, payload.message_id)) {
            return message;
          }

          hasChanges = true;
          return {
            ...message,
            status: payload.status,
          };
        });

        return hasChanges ? nextMessages : messages;
      }),
    payload.room_id,
  );
}

// Restore chat list cache
export function restoreChatListCache(
  queryClient: QueryClient,
  tab: ChatListTab,
  previous?: TChatListResponse,
) {
  if (!previous) {
    return;
  }

  queryClient.setQueryData(feedQueryKeys.getChatList(tab), previous);
}

export function restoreHistoryCache(
  queryClient: QueryClient,
  previous?: Array<
    readonly [readonly unknown[], InfiniteData<TChatHistoryResponse> | undefined]
  >,
) {
  previous?.forEach(([queryKey, data]) => {
    queryClient.setQueryData(queryKey, data);
  });
}


// Optimistically update chat list with new message
export async function applyOptimisticSendMutation(
  queryClient: QueryClient,
  payload: TSendMsgPayload,
) {
  await queryClient.cancelQueries({
    queryKey: feedQueryKeys.getChatList(payload.tab),
  });

  const previous = queryClient.getQueryData<TChatListResponse>(
    feedQueryKeys.getChatList(payload.tab),
  );
  const previousHistory = getHistorySnapshots(queryClient, payload.room_id);

  // Update user chat list with new message
  queryClient.setQueryData<TChatListResponse | undefined>(
    feedQueryKeys.getChatList(payload.tab),
    (old) =>
      old
        ? {
            ...old,
            data: applySendToChatList(old.data, payload),
          }
        : old,
  );

  const senderId = localStorageService.getActiveUserId() ?? "";
  const optimisticMessageId = payload.sender_msg_id ?? `temp-${Date.now()}`;
  const chatType = payload.tab === "dm" ? "dm" : "group";

  const baseOptimistic = {
    id: optimisticMessageId,
    roomId: payload.room_id,
    senderId: senderId,
    isMe: true,
    content: payload.content,
    createdAt: new Date().toISOString(),
    status: "sending" as const,
    deletedForEveryone: false,
    media: createChatMediaFromObjectLinks(payload.object_links),
    linkPreview: createChatLinkPreviewFromText(payload.content),
  };

  const optimisticMessage: ChatMessage =
    chatType === "group"
      ? ({ ...baseOptimistic, chatType: "group", userId: senderId } as ChatMessage)
      : ({ ...baseOptimistic, chatType: "dm" } as ChatMessage);

  // Add the optimistic message to the chat history
  updateHistoryQueries(
    queryClient,
    (previousData) => upsertHistoryMessage(previousData, optimisticMessage),
    payload.room_id,
  );

  return { previous, previousHistory };
}


// Optimistically update chat list with delete message
export async function applyOptimisticDeleteMutation(
  queryClient: QueryClient,
  payload: TDeleteMessageMutationPayload,
) {
  await queryClient.cancelQueries({
    queryKey: feedQueryKeys.getChatList(payload.tab),
  });

  const previous = queryClient.getQueryData<TChatListResponse>(
    feedQueryKeys.getChatList(payload.tab),
  );
  const previousHistory = getHistorySnapshots(queryClient, payload.room_id);

  // Update user chat list with delete message
  queryClient.setQueryData<TChatListResponse | undefined>(
    feedQueryKeys.getChatList(payload.tab),
    (old) =>
      old
        ? {
            ...old,
            data: applyDeleteToChatList(old.data, payload),
          }
        : old,
  );

  // Update chat history with delete message
  const deletedIds = new Set(payload.message_ids);
  updateHistoryQueries(
    queryClient,
    (previousData) =>
      updateHistoryMessages(previousData, (messages) =>
        applyDeleteToChatMessages(messages, deletedIds),
      ),
    payload.room_id,
  );

  return { previous, previousHistory };
}


// Optimistically update chat list with edit message
export async function applyOptimisticEditMutation(
  queryClient: QueryClient,
  payload: TEditMessageMutationPayload,
) {
  await queryClient.cancelQueries({
    queryKey: feedQueryKeys.getChatList(payload.tab),
  });

  const previous = queryClient.getQueryData<TChatListResponse>(
    feedQueryKeys.getChatList(payload.tab),
  );
  const previousHistory = getHistorySnapshots(queryClient, payload.room_id);

  // Update user chat list with edit message
  queryClient.setQueryData<TChatListResponse | undefined>(
    feedQueryKeys.getChatList(payload.tab),
    (old) =>
      old
        ? {
            ...old,
            data: applyEditToChatList(old.data, payload),
          }
        : old,
  );

  // Update chat history with edit message
  updateHistoryQueries(queryClient, (previousData) =>
    updateHistoryMessages(previousData, (messages) =>
      applyEditToChatMessages(messages, payload),
    ),
  );

  return { previous, previousHistory };
}
