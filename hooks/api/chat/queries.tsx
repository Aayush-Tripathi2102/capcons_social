// hooks/api/feed/queries.tsx
import {
  useMutation,
  useQuery,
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

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const feedStandaloneKeys = {
  getNonce: "get-nonce",
  createDM: "create-dm",
  getWebsocketConnectUrl: "get-websocket-connect-url",
  getChatList: "get-chat-list",
  getChatHistory: "get-chat-history",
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
