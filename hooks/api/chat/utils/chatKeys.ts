import type {
  TDeleteMessageMutationPayload,
  TDynamicChatListRequest,
  TEditMessageMutationPayload,
  TSendMsgPayload,
} from "@/hooks/api/chat/types";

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
    [feedStandaloneKeys.getDynamicChatList, payload] as const,
  sendMessage: (payload: TSendMsgPayload) =>
    [feedStandaloneKeys.sendMessage, payload] as const,
  deleteMessage: (payload: TDeleteMessageMutationPayload) =>
    [feedStandaloneKeys.deleteMessage, payload] as const,
  editMessage: (payload: TEditMessageMutationPayload) =>
    [feedStandaloneKeys.editMessage, payload] as const,
} as const;
