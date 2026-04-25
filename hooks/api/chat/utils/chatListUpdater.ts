import type {
  MsgPayload,
  ReadPayload,
  TChatListData,
  TDeleteMessageMutationPayload,
  TEditMessageMutationPayload,
  TSendMsgPayload,
} from "@/hooks/api/chat/types";

export type ChatListTab = "dm" | "room";

// Move message to top of the chat list
function moveMessageToTop(
  messages: TChatListData[],
  index: number,
  nextMessage: TChatListData,
) {
  const nextMessages = [...messages];
  nextMessages.splice(index, 1);
  nextMessages.unshift(nextMessage);
  return nextMessages;
}

// Apply send message to chat list
export function applySendToChatList(
  messages: TChatListData[],
  payload: TSendMsgPayload,
) {
  const messageIndex = messages.findIndex(
    (message) =>
      message.room_id === payload.room_id ||
      (payload.tab === "dm" && message.target_id === payload.to),
  );

  if (messageIndex === -1) {
    return messages;
  }

  const message = messages[messageIndex];

  // Update user chat list with new message
  const updatedMessage: TChatListData = {
    ...message,
    latest_message: payload.content,
    latest_message_id: payload.sender_msg_id ?? `temp-${Date.now()}`,
    has_media: Boolean(payload.object_links?.length),
    has_delete: false,
    unread_count: 0,
  };

  // Move message to top of the chat list
  return moveMessageToTop(messages, messageIndex, updatedMessage);
}

function isPayloadRelevantForTab(tab: ChatListTab, payload: MsgPayload) {
  if (tab === "dm") {
    return payload.type === "dm";
  }

  return payload.type === "group";
}

function getCounterpartId(payload: MsgPayload, activeUserId: string) {
  if (payload.type !== "dm") {
    return "";
  }

  return payload.from === activeUserId ? payload.to : payload.from;
}

function findMatchingMessageIndex(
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
  messages: TChatListData[],
  payload: MsgPayload,
  activeUserId: string,
  isActiveThread: (thread: TChatListData) => boolean,
  tab: ChatListTab,
) {
  if (!isPayloadRelevantForTab(tab, payload)) {
    return messages;
  }

  const matchedIndex = findMatchingMessageIndex(messages, payload, activeUserId);

  if (matchedIndex === -1) {
    return messages;
  }

  const matchedExistingMessage = messages[matchedIndex];
  const isIncoming = payload.from !== activeUserId;
  const nextThread: TChatListData = {
    ...matchedExistingMessage,
    latest_message: payload.content,
    latest_message_id: payload._id ?? payload.sender_msg_id,
    room_id: payload.room_id || matchedExistingMessage.room_id,
    has_delete: Boolean(payload.deleted_by_sender),
    has_media: Boolean(payload.object_links?.length),
    unread_count:
      isIncoming && !isActiveThread(matchedExistingMessage)
        ? matchedExistingMessage.unread_count + 1
        : 0,
  };

  return moveMessageToTop(messages, matchedIndex, nextThread);
}

// Apply delete message to chat list
export function applyDeleteToChatList(
  messages: TChatListData[],
  payload: TDeleteMessageMutationPayload,
) {
  const deletedIds = new Set(payload.message_ids);

  return messages.map((message) => {
    if (message.room_id !== payload.room_id) {
      return message;
    }

    if (
      deletedIds.size > 0 &&
      !deletedIds.has(message.latest_message_id)
    ) {
      return message;
    }

    return {
      ...message,
      latest_message: "",
      has_delete: true,
      has_media: false,
    };
  });
}

// Apply edit message to chat list
export function applyEditToChatList(
  messages: TChatListData[],
  payload: TEditMessageMutationPayload,
) {
  return messages.map((message) =>
    message.latest_message_id === payload.message_id
      ? {
          ...message,
          latest_message: payload.content,
          has_delete: false,
        }
      : message,
  );
}

export function applyReadToChatList(
  messages: TChatListData[],
  payload: ReadPayload,
) {
  return messages.map((message) =>
    message.room_id === payload.room_id
      ? {
          ...message,
          unread_count: 0,
        }
      : message,
  );
}

export function clearActiveThreadUnread(
  messages: TChatListData[],
  isActiveThread: (message: TChatListData) => boolean,
) {
  let hasChanges = false;

  const nextMessages = messages.map((message) => {
    if (!isActiveThread(message) || message.unread_count === 0) {
      return message;
    }

    hasChanges = true;
    return {
      ...message,
      unread_count: 0,
    };
  });

  return hasChanges ? nextMessages : messages;
}
