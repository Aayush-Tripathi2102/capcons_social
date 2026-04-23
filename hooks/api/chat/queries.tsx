// hooks/api/feed/queries.tsx
import {
  useMutation,
  useQuery,
  useQueryClient,
  useSuspenseInfiniteQuery,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "../shared/types";
import {
  TChatHistoryApiMessage,
  TChatHistoryApiResponse,
  TChatHistoryRequest,
  TChatHistoryResponse,
  TChatListResponse,
  TCreateDmPayload,
  TCreateDmResponse,
  TGetNonceResponse,
} from "./types";
import { usePathname } from "next/navigation";
import { localStorageService } from "@/lib/localStorage";

function moveToTop<T>(arr: T[], index: number, item: T) {
  const next = [...arr];
  next.splice(index, 1);
  next.unshift(item);
  return next;
}

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const feedStandaloneKeys = {
  getNonce: "get-nonce",
  createDM: "create-dm",
  getWebsocketConnectUrl: "get-websocket-connect-url",
  getChatList: "get-chat-list",
  getChatHistory: "get-chat-history",
  getDynamicChatList: "get-dynamic-chat-list",
  sendMessage: "send-message",
  deleteMessage: "delete-message",
  editMessage: "edit-message",
} as const;

export const feedQueryKeys = {
  getNonce: () => [feedStandaloneKeys.getNonce] as const,
  createDM: () => [feedStandaloneKeys.createDM] as const,
  getWebsocketConnectUrl: () =>
    [feedStandaloneKeys.getWebsocketConnectUrl] as const,
  getChatList: (tab: "room" | "dm") =>
    [feedStandaloneKeys.getChatList, tab] as const,
  getChatHistory: (
    room_id: string,
    user_id: string,
    limit: number,
    message_id?: string,
    skip?: number,
  ) =>
    [
      feedStandaloneKeys.getChatHistory,
      room_id,
      user_id,
      limit,
      message_id,
      skip,
    ] as const,
  getDynamicChatList: (payload: TDynamicChatListRequest) =>
    [feedQueryKeys.getDynamicChatList, payload] as const,
  sendMessage: (payload: TSendMsgPayload) =>
    [feedStandaloneKeys.sendMessage, payload] as const,

  deleteMessage: (payload: TDeletePayload) =>
    [feedStandaloneKeys.deleteMessage, payload] as const,

  editMessage: (payload: TEditMsgPayload) =>
    [feedStandaloneKeys.editMessage, payload] as const,
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const getNonceFn = async (): Promise<TGetNonceResponse> => {
  const { data } = await apiRequest.post<TGetNonceResponse>(
    API_ENDPOINTS.ws.nonce,
  );
  return data;
};

export const useGetNonce = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getNonce(),
    mutationFn: getNonceFn,
  });
};

export const getUserChatList = async (tab: "room" | "dm") => {
  const { data } = await apiRequest.get<TChatListResponse>(
    API_ENDPOINTS.chats.chatList(tab),
  );
  console.log("chat list", data);
  return data;
};

export const getChatHistory = async (payload: TChatHistoryRequest) => {
  const { data } = await apiRequest.get<TChatHistoryApiResponse>(
    API_ENDPOINTS.chats.chatHistory(
      payload.room_id,
      payload.user_id,
      payload.skip,
      payload.limit,
    ),
  );

  return {
    ...data,
    data: {
      ...data.data,
      messages: (data.data.messages || []).map(
        (message: TChatHistoryApiMessage) => ({
          ...message,
          isMe: message.from === payload.user_id,
        }),
      ),
    },
  } satisfies TChatHistoryResponse;
};

// Create DM
export const createDM = async (
  payload: TCreateDmPayload,
): Promise<TCreateDmResponse> => {
  const { data } = await apiRequest.post<TCreateDmResponse>(
    API_ENDPOINTS.ws.createDM,
    payload,
  );
  return data;
};

export const useCreateDM = () => {
  return useMutation({
    mutationKey: feedQueryKeys.createDM(),
    mutationFn: createDM,
  });
};

// Websocket connect url
export const getWebsocketConnectUrl = async (
  nonce: string,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.get<TApiBaseResponse>(
    API_ENDPOINTS.ws.connect(nonce),
  );
  return data;
};

export const useGetWebsocketConnectUrl = () => {
  return useMutation({
    mutationKey: feedQueryKeys.getWebsocketConnectUrl(),
    mutationFn: getWebsocketConnectUrl,
  });
};

// Get chat list
export const useGetChatList = (tab: "room" | "dm") => {
  return useQuery({
    queryKey: feedQueryKeys.getChatList(tab),
    queryFn: () => getUserChatList(tab),
  });
};

export const useGetChatListUnreadCount = (tab: "room" | "dm") => {
  let unreadCount = 0;
  const { data } = useGetChatList(tab);
  data?.data.forEach((chat) => {
    if (chat.unread_count > 0) {
      unreadCount += 1;
    }
  });
  return unreadCount;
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
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      const messagesCount = allPages.reduce(
        (count, page) => count + (page.data?.messages?.length || 0),
        0,
      );
      const totalMessages = lastPage.data?.total_message || 0;

      if (messagesCount < totalMessages) {
        return allPages.length;
      }
      return undefined;
    },
  });
};

export const useGetDynamicChatList = (payload: TDynamicChatListRequest) => {
  return useQuery({
    queryKey: feedQueryKeys.getDynamicChatList(payload),
    queryFn: () => getUserChatList(payload.tab),
    select: (data) => {
      // get the latest message and put in an array
      return data.data.filter((thread) =>
        payload.search
          ? (thread as unknown as { name: string }).name
              .toLowerCase()
              .includes(payload.search.toLowerCase())
          : true,
      );
    },
  });
};

export const useSendMessage = (payload: TSendMsgPayload) => {
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const activeUserId = localStorageService.getActiveUserId() ?? "";

  return useMutation({
    mutationKey: feedQueryKeys.sendMessage(payload),
    mutationFn: () => sendMessage(payload),

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: feedQueryKeys.getChatList(payload.tab),
      });

      const previous = queryClient.getQueryData<TChatListResponse>(
        feedQueryKeys.getChatList(payload.tab),
      );

      queryClient.setQueryData(
        feedQueryKeys.getChatList(payload.tab),
        (old?: TChatListResponse) => {
          if (!old) return old;

          const threads = old.data;

          const index = threads.findIndex(
            (t) => t.room_id === payload.room_id || t.target_id === payload.to,
          );

          if (index === -1) return old;

          const thread = threads[index];

          const updated = {
            ...thread,
            latest_message: payload.content,
            latest_message_id: payload.sender_msg_id ?? `temp-${Date.now()}`,
            has_media: !!payload.object_links?.length,
            has_delete: false,
            unread_count: 0,
          };

          return {
            ...old,
            data: moveToTop(threads, index, updated),
          };
        },
      );

      return { previous };
    },

    onError: (_, __, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(
          feedQueryKeys.getChatList(payload.tab),
          ctx.previous,
        );
      }
    },
  });
};

export const useDeleteMessage = (payload: TDeletePayload) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: feedQueryKeys.deleteMessage(payload),
    mutationFn: () => deleteMessage(payload),

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: feedQueryKeys.getChatList(payload.tab),
      });

      const previous = queryClient.getQueryData<TChatListResponse>(
        feedQueryKeys.getChatList(payload.tab),
      );

      queryClient.setQueryData(
        feedQueryKeys.getChatList(payload.tab),
        (old?: TChatListResponse) => {
          if (!old) return old;

          const deletedIds = new Set(payload.message_ids || []);

          const next = old.data.map((thread) => {
            // room level delete
            if (payload.room_id && thread.room_id === payload.room_id) {
              return {
                ...thread,
                latest_message: "",
                has_delete: true,
                has_media: false,
              };
            }

            // message level delete
            if (deletedIds.has(thread.latest_message_id)) {
              return {
                ...thread,
                latest_message: "",
                has_delete: true,
                has_media: false,
              };
            }

            return thread;
          });

          return { ...old, data: next };
        },
      );

      return { previous };
    },

    onError: (_, __, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(
          feedQueryKeys.getChatList(payload.tab),
          ctx.previous,
        );
      }
    },
  });
};

export const useEditMessage = (payload: TEditMsgPayload) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: feedQueryKeys.editMessage(payload),
    mutationFn: () => editMessage(payload),

    onMutate: async () => {
      await queryClient.cancelQueries({
        queryKey: feedQueryKeys.getChatList(payload.tab),
      });

      const previous = queryClient.getQueryData<TChatListResponse>(
        feedQueryKeys.getChatList(payload.tab),
      );

      queryClient.setQueryData(
        feedQueryKeys.getChatList(payload.tab),
        (old?: TChatListResponse) => {
          if (!old) return old;

          const next = old.data.map((thread) =>
            thread.latest_message_id === payload.message_id
              ? {
                  ...thread,
                  latest_message: payload.content,
                  has_delete: false,
                }
              : thread,
          );

          return { ...old, data: next };
        },
      );

      return { previous };
    },

    onError: (_, __, ctx) => {
      if (ctx?.previous) {
        queryClient.setQueryData(
          feedQueryKeys.getChatList(payload.tab),
          ctx.previous,
        );
      }
    },
  });
};