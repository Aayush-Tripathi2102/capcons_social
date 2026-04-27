import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "@/hooks/api/shared/types";
import type {
  TChatHistoryApiResponse,
  TChatHistoryRequest,
  TChatHistoryResponse,
  TChatListResponse,
  TCreateDmPayload,
  TCreateDmResponse,
} from "@/hooks/api/chat/types";
import { mapHistoryMessageToChatMessage } from "./chatUtils";

// Get user chat list in private or in circle
export const getUserChatList = async (tab: "room" | "dm") => {
  const { data } = await apiRequest.get<TChatListResponse>(
    API_ENDPOINTS.chats.chatList(tab),
  );
  return data;
};


// Get user chat history in private or in circle
export const getChatHistory = async (
  payload: TChatHistoryRequest,
): Promise<TChatHistoryResponse> => {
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
    // Map history messages to chat messages for current user
    data: {
      ...data.data,
      messages: await Promise.all(
        (data.data.messages || []).map((message) =>
          mapHistoryMessageToChatMessage(message, payload.user_id),
        ),
      ),
    },
  };
};

// Create DM room with user
export const createDM = async (
  payload: TCreateDmPayload,
): Promise<TCreateDmResponse> => {
  const { data } = await apiRequest.post<TCreateDmResponse>(
    API_ENDPOINTS.ws.createDM,
    payload,
  );
  return data;
};

// Get websocket connect url for current user
export const getWebsocketConnectUrl = async (
  nonce: string,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.get<TApiBaseResponse>(
    API_ENDPOINTS.ws.connect(nonce),
  );
  return data;
};
