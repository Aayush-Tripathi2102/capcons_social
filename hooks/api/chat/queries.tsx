import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";

import {
  createDM,
  getChatHistory,
  getUserChatList,
  getWebsocketConnectUrl,
} from "./utils/chatApi";
import {
  applyOptimisticDeleteMutation,
  applyOptimisticEditMutation,
  applyOptimisticSendMutation,
  patchMessageStatusCache,
  restoreHistoryCache,
  restoreChatListCache,
} from "./utils/chatCache";
import { feedQueryKeys, feedStandaloneKeys } from "./utils/chatKeys";
import {
  useActiveChatMessagesReadReceipt,
  useChatRealtimeBridge,
} from "./utils/chatRealtimeHooks";
import { getNonceFn } from "./realtime";
import type {
  TChatHistoryApiResponse,
  TChatHistoryRequest,
  TChatHistoryResponse,
  TDeleteMessageMutationPayload,
  TEditMessageMutationPayload,
  TSendMsgPayload,
} from "./types";
import { fetchProfileById, useGetProfileById } from "../profile/queries";

export { getNonceFn } from "./realtime";
export {
  createDM,
  getChatHistory,
  getUserChatList,
  getWebsocketConnectUrl,
} from "./utils/chatApi";
export { feedQueryKeys, feedStandaloneKeys } from "./utils/chatKeys";

export {
  patchMessageStatusCache,
  useActiveChatMessagesReadReceipt,
  useChatRealtimeBridge,
};

export const useGetNonce = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getNonce(),
    mutationFn: getNonceFn,
  });
};

export const useCreateDM = () => {
  return useMutation({
    mutationKey: feedQueryKeys.createDM(),
    mutationFn: createDM,
  });
};

export const useGetWebsocketConnectUrl = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getWebsocketConnectUrl(),
    mutationFn: getWebsocketConnectUrl,
  });
};

export const useGetChatList = (tab: "room" | "dm") => {
  return useQuery({
    queryKey: feedQueryKeys.getChatList(tab),
    queryFn: () => getUserChatList(tab),
  });
};

export const useGetChatListUnreadCount = (tab: "room" | "dm") => {
  const { data } = useGetChatList(tab);

  return (data?.data ?? []).reduce(
    (unreadCount, chat) => unreadCount + (chat.unread_count > 0 ? 1 : 0),
    0,
  );
};


export const useGetChatHistory = (
  payload: Omit<TChatHistoryRequest, "skip">,
) => {
  return useSuspenseInfiniteQuery({
    queryKey: feedQueryKeys.getChatHistory(
      payload.room_id,
      payload.user_id,
      payload.limit,
      payload.message_id,
    ),
    queryFn: ({ pageParam = 1 }) =>
      getChatHistory({ ...payload, skip: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const messagesCount = allPages.reduce(
        (count, page) => count + (page.data?.messages?.length || 0),
        0,
      );
      const totalMessages = lastPage.data?.total_message || 0;

      if (messagesCount < totalMessages) {
        return allPages.length + 1;
      }

      return undefined;
    },
  });
};

// Resolve optimistic payload
async function resolveOptimisticPayload<TPayload>(payload: TPayload) {
  return payload;
}

// Send message with optimistic update
export const useSendMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [feedStandaloneKeys.sendMessage],
    mutationFn: resolveOptimisticPayload<TSendMsgPayload>,
    onMutate: async (payload) => {
      return applyOptimisticSendMutation(queryClient, payload);
    },
    onError: (_error, payload, context) => {
      restoreChatListCache(queryClient, payload.tab, context?.previous);
      restoreHistoryCache(queryClient, context?.previousHistory);
    },
  });
};

export const useDeleteMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [feedStandaloneKeys.deleteMessage],
    mutationFn: resolveOptimisticPayload<TDeleteMessageMutationPayload>,
    onMutate: async (payload) => {
      return applyOptimisticDeleteMutation(queryClient, payload);
    },
    onError: (_error, payload, context) => {
      restoreChatListCache(queryClient, payload.tab, context?.previous);
      restoreHistoryCache(queryClient, context?.previousHistory);
    },
  });
};

export const useEditMessage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: [feedStandaloneKeys.editMessage],
    mutationFn: resolveOptimisticPayload<TEditMessageMutationPayload>,
    onMutate: async (payload) => {
      return applyOptimisticEditMutation(queryClient, payload);
    },
    onError: (_error, payload, context) => {
      restoreChatListCache(queryClient, payload.tab, context?.previous);
      restoreHistoryCache(queryClient, context?.previousHistory);
    },
  });
};
