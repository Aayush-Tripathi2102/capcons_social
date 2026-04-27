import type {
  ChatMessage,
  ChatMessageStatus,
} from "@/app/social/chat/_data/chatData";
import {
  createChatMediaFromObjectLinks,
  createChatLinkPreviewFromText,
} from "@/app/social/chat/_data/chatData";
import type {
  EditMsgPayload,
  MsgPayload,
  TChatHistoryApiMessage,
} from "@/hooks/api/chat/types";
import { generateUUID } from "@/lib/utils";
import { fetchProfileById } from "../../profile/queries";

// This function is used to get the status of the message from the payload
export function getMessageStatusFromPayload(message: {
  delivered_at?: string;
  read_at?: string;
}): ChatMessageStatus {
  if (message.read_at) {
    return "read";
  }

  if (message.delivered_at) {
    return "delivered";
  }

  return "sent";
}



export const chatGroupHistoryMessagesMeta = async (
  from: string,
): Promise<{
  username: string;
  pfp: string;
  userId: string;
}> => {
  const { data: user } = await fetchProfileById(from);
  return {
    username: user.name ?? "",
    pfp: user.pfp_url ?? "",
    userId: from,
  };
};

// This function is used to check if the message matches the id
// We use this function to check if the message matches the id and serverMessageId
export function doesChatMessageMatchId(
  message: ChatMessage,
  messageId: string,
) {
  return message.id === messageId || message.serverMessageId === messageId;
}

// This function is map the data from TChatHistoryApiMessage to ChatMessage interface
// We use this function to map the data from the API to our ChatMessage interface which is used in the UI
// TChatHistoryApiMessage is the data from the API
// ChatMessage is the data that we use in our UI
export async function mapHistoryMessageToChatMessage(
  message: TChatHistoryApiMessage,
  currentUserId: string,
): Promise<ChatMessage> {
  const chatType = message.type === "dm" ? "dm" : "group";
  const base = {
    id: message.sender_msg_id || message._id || generateUUID(),
    serverMessageId: message._id,
    roomId: message.room_id,
    senderId: message.from,
    isMe: message.from === currentUserId,
    content: message.content,
    createdAt: message.sent_at,
    deletedForEveryone: message.deleted_by_sender,
    status: getMessageStatusFromPayload(message),
    media: createChatMediaFromObjectLinks(message.object_links),
    linkPreview: createChatLinkPreviewFromText(message.content),
  };

  if (chatType === "group") {
    const meta = await chatGroupHistoryMessagesMeta(message.from);
    return {
      ...base,
      chatType: "group",
      ...meta,
    } as ChatMessage;
  }

  return {
    ...base,
    chatType: "dm",
  } as ChatMessage;
}

export async function mapRealtimeMessageToChatMessage(
  payload: MsgPayload,
  currentUserId: string,
): Promise<ChatMessage> {
  const chatType = payload.type === "dm" ? "dm" : "group";
  const base = {
    id: payload.sender_msg_id || payload._id || generateUUID(),
    serverMessageId: payload._id,
    roomId: payload.room_id,
    senderId: payload.from,
    isMe: payload.from === currentUserId,
    content: payload.content,
    createdAt: payload.sent_at ?? new Date().toISOString(),
    deletedForEveryone: Boolean(payload.deleted_by_sender),
    status: getMessageStatusFromPayload(payload),
    media: createChatMediaFromObjectLinks(payload.object_links),
    linkPreview: createChatLinkPreviewFromText(payload.content),
  };

  if (chatType === "group") {
    const meta = await chatGroupHistoryMessagesMeta(payload.from);
    return {
      ...base,
      chatType: "group",
      ...meta,
    } as ChatMessage;
  }

  return {
    ...base,
    chatType: "dm",
  } as ChatMessage;
}

function getMergedStatus(
  firstStatus?: ChatMessageStatus,
  secondStatus?: ChatMessageStatus,
): ChatMessageStatus | undefined {
  if (!firstStatus) {
    return secondStatus;
  }

  if (!secondStatus) {
    return firstStatus;
  }

  if (firstStatus === "read" || secondStatus === "read") {
    return "read";
  }

  if (firstStatus === "delivered" || secondStatus === "delivered") {
    return "delivered";
  }

  if (firstStatus === "sent" || secondStatus === "sent") {
    return "sent";
  }

  if (firstStatus === "sending" || secondStatus === "sending") {
    return "sending";
  }

  return secondStatus;
}

export function mergeChatMessages(
  baseMessage: ChatMessage,
  overrideMessage: ChatMessage,
): ChatMessage {
  const chatType =
    overrideMessage.chatType ?? baseMessage.chatType ?? "dm";

  const mergedBase = {
    ...baseMessage,
    ...overrideMessage,
    status:
      getMergedStatus(baseMessage.status, overrideMessage.status) ?? "sent",
    serverMessageId:
      overrideMessage.serverMessageId ?? baseMessage.serverMessageId,
    media: overrideMessage.media ?? baseMessage.media,
    linkPreview: overrideMessage.linkPreview ?? baseMessage.linkPreview,
  };

  if (chatType === "group") {
    const overrideGroup =
      overrideMessage.chatType === "group" ? overrideMessage : undefined;
    const baseGroup =
      baseMessage.chatType === "group" ? baseMessage : undefined;

    return {
      ...mergedBase,
      chatType: "group",
      username: overrideGroup?.username ?? baseGroup?.username ?? "",
      pfp: overrideGroup?.pfp ?? baseGroup?.pfp ?? "",
      userId: overrideGroup?.userId ?? baseGroup?.userId ?? mergedBase.senderId,
    } as ChatMessage;
  }

  return {
    ...mergedBase,
    chatType: "dm",
  } as ChatMessage;
}

export function upsertChatMessage(
  previousMessages: ChatMessage[],
  nextMessage: ChatMessage,
) {
  const messageIndex = previousMessages.findIndex(
    (message) => message.id === nextMessage.id,
  );

  if (messageIndex === -1) {
    return [nextMessage, ...previousMessages];
  }

  const nextMessages = [...previousMessages];
  nextMessages[messageIndex] = mergeChatMessages(
    nextMessages[messageIndex],
    nextMessage,
  );
  return nextMessages;
}


// Create a deleted chat message
function createDeletedChatMessage(message: ChatMessage): ChatMessage {
  return {
    ...message,
    content: "",
    media: undefined,
    deletedForEveryone: true,
    linkPreview: undefined,
  };
}


// Apply delete to chat messages
export function applyDeleteToChatMessages(
  previousMessages: ChatMessage[],
  deletedIds: Set<string>,
) {
  return previousMessages.map((message) =>
    deletedIds.has(message.id) ||
    (message.serverMessageId ? deletedIds.has(message.serverMessageId) : false)
      ? createDeletedChatMessage(message)
      : message,
  );
}

// Apply edit to chat messages
export function applyEditToChatMessages(
  previousMessages: ChatMessage[],
  payload: EditMsgPayload,
) {
  let hasChanges = false;

  const nextMessages = previousMessages.map((message) => {
    if (!doesChatMessageMatchId(message, payload.message_id)) {
      return message;
    }

    hasChanges = true;
    return {
      ...message,
      content: payload.content,
      deletedForEveryone: false,
      linkPreview: createChatLinkPreviewFromText(payload.content),
    };
  });

  return hasChanges ? nextMessages : previousMessages;
}


// Apply read to chat messages -- patched
export function applyReadToChatMessages(
  previousMessages: ChatMessage[],
  currentUserId: string,
) {
  let hasChanges = false;

  const nextMessages = previousMessages.map((message) => {
    if (message.senderId !== currentUserId || message.status === "read") {
      return message;
    }

    hasChanges = true;
    return {
      ...message,
      status: "read" as const,
    };
  });

  return hasChanges ? nextMessages : previousMessages;
}

export function mergeChatMessageCollections(
  apiMessages: ChatMessage[],
  localMessages: ChatMessage[],
  deletedMessageIds?: Set<string>,
) {
  const messageMap = new Map<string, ChatMessage>();

  for (const message of apiMessages) {
    messageMap.set(message.id, message);
  }

  for (const message of localMessages) {
    const existingMessage = messageMap.get(message.id);
    messageMap.set(
      message.id,
      existingMessage ? mergeChatMessages(existingMessage, message) : message,
    );
  }

  if (deletedMessageIds?.size) {
    for (const [messageId, message] of messageMap) {
      if (
        deletedMessageIds.has(message.id) ||
        (message.serverMessageId &&
          deletedMessageIds.has(message.serverMessageId))
      ) {
        messageMap.set(messageId, createDeletedChatMessage(message));
      }
    }
  }

  return Array.from(messageMap.values()).sort(
    (firstMessage, secondMessage) =>
      new Date(firstMessage.createdAt).getTime() -
      new Date(secondMessage.createdAt).getTime(),
  );
}

export function markOutgoingMessagesAsRead(
  previousMessages: ChatMessage[],
  apiMessages: ChatMessage[],
  currentUserId: string,
) {
  let hasChanges = false;

  const nextMessages = previousMessages.map((message) => {
    if (message.senderId !== currentUserId || message.status === "read") {
      return message;
    }

    hasChanges = true;
    return {
      ...message,
      status: "read" as const,
    };
  });

  const existingIds = new Set(nextMessages.map((message) => message.id));

  for (const message of apiMessages) {
    if (
      message.senderId !== currentUserId ||
      message.status === "read" ||
      existingIds.has(message.id)
    ) {
      continue;
    }

    hasChanges = true;
    nextMessages.push({
      ...message,
      status: "read",
    });
  }

  return hasChanges ? nextMessages : previousMessages;
}
