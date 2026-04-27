"use client";

import type { ChangeEvent } from "react";
import { useMemo, useRef, useState } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";

import type { ChatBubbleClusterPosition } from "@/app/social/chat/_components/ChatBubble";
import type {
  ChatAttachment,
  ChatMessage,
  ChatParticipant,
  ChatThreadType,
} from "@/app/social/chat/_data/chatData";
import { CHAT_GROUP_GAP_MINUTES } from "@/app/social/chat/_data/chatData";
import { ContentType, useUploadFileMulti } from "@/hooks/api";
import {
  feedQueryKeys,
  feedStandaloneKeys,
  useDeleteMessage,
  useEditMessage,
  useGetChatHistory,
  useSendMessage,
} from "@/hooks/api/chat/queries";
import { patchMessageStatusCache } from "@/hooks/api/chat/utils/chatCache";
import { useActiveChatMessagesReadReceipt } from "@/hooks/api/chat/utils/chatRealtimeHooks";
import { localStorageService } from "@/lib/localStorage";
import { generateUUID } from "@/lib/utils";
import {
  createChatSender,
  deleteMessages,
  editMessage,
  getRealtimeClient,
} from "./realtimeClient";

function shouldClusterMessages(
  previousMessage: ChatMessage,
  nextMessage: ChatMessage,
) {
  if (previousMessage.senderId !== nextMessage.senderId) {
    return false;
  }

  if (
    !isSameDay(
      parseISO(previousMessage.createdAt),
      parseISO(nextMessage.createdAt),
    )
  ) {
    return false;
  }

  const previousTime = new Date(previousMessage.createdAt).getTime();
  const nextTime = new Date(nextMessage.createdAt).getTime();

  return (
    Math.abs(nextTime - previousTime) <= CHAT_GROUP_GAP_MINUTES * 60 * 1000
  );
}

export function revokeAttachmentPreview(attachment: ChatAttachment) {
  if (attachment.previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(attachment.previewUrl);
  }
}

export function useResolvedChatThread({
  currentUser,
  isRealtimeReady,
  otherParticipant,
  otherPersonUserId,
  roomId,
  threadType,
}: {
  currentUser: ChatParticipant;
  isRealtimeReady: boolean;
  otherParticipant: ChatParticipant;
  otherPersonUserId: string;
  roomId: string;
  threadType: ChatThreadType;
}) {
  const queryClient = useQueryClient();
  const {
    data: chatHistory,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetChatHistory({
    room_id: roomId,
    user_id: currentUser.id,
    limit: 20,
  });
  const { mutateAsync: uploadFile } = useUploadFileMulti("useruploaded/posts");
  const { mutateAsync: applySendMessageOptimistic } = useSendMessage();
  const { mutateAsync: applyDeleteMessageOptimistic } = useDeleteMessage();
  const { mutateAsync: applyEditMessageOptimistic } = useEditMessage();

  const [draft, setDraft] = useState("");
  const [editingMessage, setEditingMessage] = useState<ChatMessage | null>(null);
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const messages = useMemo(
    () => {
      const allMessages = chatHistory?.pages?.flatMap((page) => page.data?.messages || []) || [];
      return [...allMessages].reverse();
    },
    [chatHistory],
  );

  const renderedMessages = useMemo(
    () =>
      messages.map((message, index) => {
        const previousMessage = messages[index - 1];
        const nextMessage = messages[index + 1];
        const shouldGroupWithPrevious = previousMessage
          ? shouldClusterMessages(previousMessage, message)
          : false;
        const shouldGroupWithNext = nextMessage
          ? shouldClusterMessages(message, nextMessage)
          : false;

        const clusterPosition: ChatBubbleClusterPosition =
          shouldGroupWithPrevious
            ? shouldGroupWithNext
              ? "middle"
              : "bottom"
            : shouldGroupWithNext
              ? "top"
              : "single";

        return {
          author:
            message.senderId === currentUser.id ? currentUser : otherParticipant,
          clusterPosition,
          dateDividerLabel:
            !previousMessage ||
            !isSameDay(
              parseISO(previousMessage.createdAt),
              parseISO(message.createdAt),
            )
              ? format(parseISO(message.createdAt), "EEE, d MMM")
              : null,
          isMe: message.senderId === currentUser.id,
          message,
          showAuthor: threadType === "circle",
        };
      }),
    [currentUser, messages, otherParticipant, threadType],
  );

  const isUploadingAttachment = attachments.some(
    (attachment) => attachment.isUploading,
  );
  const isEditing = Boolean(editingMessage);
  const canSend =
    (draft.trim().length > 0 || attachments.length > 0) &&
    !isUploadingAttachment &&
    isRealtimeReady;
  const chatTab = threadType === "circle" ? "room" : "dm";

  useActiveChatMessagesReadReceipt({
    apiMessages: messages,
    currentUserId: currentUser.id,
    isRealtimeReady,
    roomId,
  });

  const clearComposerAttachments = () => {
    attachments.forEach(revokeAttachmentPreview);
    setAttachments([]);
    setAttachmentError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setAttachments((previousAttachments) => {
      const nextAttachments = previousAttachments.filter(
        (attachment) => attachment.id !== attachmentId,
      );
      const removedAttachment = previousAttachments.find(
        (attachment) => attachment.id === attachmentId,
      );

      if (removedAttachment) {
        revokeAttachmentPreview(removedAttachment);
      }

      return nextAttachments;
    });
  };

  const handleAttachmentSelection = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    if (isEditing) {
      return;
    }

    const selectedFiles = Array.from(event.target.files || []).slice(
      0,
      Math.max(0, 4 - attachments.length),
    );

    if (!selectedFiles.length) {
      return;
    }

    setAttachmentError(null);

    await Promise.all(
      selectedFiles.map(async (file) => {
        const attachmentId = generateUUID();
        const previewUrl = URL.createObjectURL(file);
        const attachmentType: ContentType = file.type.startsWith("video/")
          ? "video"
          : "image";
        const optimisticAttachment: ChatAttachment = {
          id: attachmentId,
          type: file.type === "image/gif" ? "gif" : attachmentType,
          url: previewUrl,
          previewUrl,
          name: file.name,
          size: file.size,
          file,
          isUploading: true,
        };

        setAttachments((previousAttachments) => [
          ...previousAttachments,
          optimisticAttachment,
        ]);

        try {
          const [uploadedFile] = await uploadFile({
            contentType: attachmentType,
            fileOrUrl: file,
          });

          setAttachments((previousAttachments) =>
            previousAttachments.map((attachment) =>
              attachment.id === attachmentId
                ? {
                    ...attachment,
                    url: uploadedFile.url,
                    isUploading: false,
                  }
                : attachment,
            ),
          );
        } catch (error) {
          revokeAttachmentPreview(optimisticAttachment);
          setAttachmentError(
            error instanceof Error
              ? error.message
              : "Failed to upload attachment",
          );
          setAttachments((previousAttachments) =>
            previousAttachments.filter(
              (attachment) => attachment.id !== attachmentId,
            ),
          );
        }
      }),
    );
  };

  const handleSend = async (submittedText?: string) => {
    const client = getRealtimeClient();
    const content =
      typeof submittedText === "string" ? submittedText.trim() : draft.trim();
    const uploadedObjectLinks = attachments.flatMap((attachment) =>
      !attachment.isUploading && attachment.url ? [attachment.url] : [],
    );

    if (!client || (!content && uploadedObjectLinks.length === 0) || !roomId) {
      return;
    }

    if (editingMessage) {
      const originalContent = editingMessage.content.trim();
      const messageId = editingMessage.serverMessageId ?? editingMessage.id;

      if (content === originalContent) {
        setEditingMessage(null);
        setDraft("");
        return;
      }
      
      try {
        await applyEditMessageOptimistic({
          tab: chatTab,
          room_id: roomId,
          message_id: messageId,
          content,
        });

        await editMessage(client, {
          message_id: messageId,
          content,
        });

        setEditingMessage(null);
        setDraft("");
      } catch (error) {
        console.error("Edit failed:", error);
      }
      return;
    }

    const senderId = localStorageService.getActiveUserId() ?? currentUser.id;
    const send = createChatSender(client, {
      senderId,
      roomId,
      defaultTo: otherPersonUserId,
    });
    const id = generateUUID();
    setDraft("");
    clearComposerAttachments();

    try {
      await applySendMessageOptimistic({
        tab: chatTab,
        room_id: roomId,
        to: otherPersonUserId,
        content,
        object_links: uploadedObjectLinks,
        sender_msg_id: id,
      });

      await send({
        content,
        object_links: uploadedObjectLinks,
        sender_msg_id: id,
        type: threadType === "circle" ? "group" : "dm",
      });

      patchMessageStatusCache(queryClient, {
        room_id: roomId,
        message_id: id,
        status: "sent",
      });
    } catch (error) {
      console.error("Send failed:", error);
      patchMessageStatusCache(queryClient, {
        room_id: roomId,
        message_id: id,
        status: "failed",
      });
      void queryClient.invalidateQueries({
        queryKey: feedQueryKeys.getChatList(chatTab),
      });
    }
  };

  const handleDelete = async (message: ChatMessage) => {
    const client = getRealtimeClient();

    if (!client || !roomId) {
      return;
    }

    if (
      editingMessage &&
      (editingMessage.id === message.id ||
        editingMessage.serverMessageId === message.serverMessageId)
    ) {
      handleCancelEdit();
    }

    try {
      await applyDeleteMessageOptimistic({
        tab: chatTab,
        room_id: roomId,
        message_ids: [message.serverMessageId ?? message.id],
      });

      await deleteMessages(client, {
        message_ids: [message.serverMessageId ?? message.id],
        type: threadType === "circle" ? "group" : "dm",
        room_id: roomId,
        from: currentUser.id,
        to: otherPersonUserId,
      });
    } catch (error) {
      console.error("Delete failed:", error);
      void queryClient.invalidateQueries({
        queryKey: feedQueryKeys.getChatList(chatTab),
      });
      void queryClient.invalidateQueries({
        queryKey: [feedStandaloneKeys.getChatHistory, roomId],
      });
    }
  };

  const handleForward = () => {};
  const handleReply = () => {};

  const handleEditStart = (message: ChatMessage) => {
    if (
      editingMessage &&
      editingMessage.id !== message.id &&
      !window.confirm("Discard the current edit and start editing another message?")
    ) {
      return;
    }

    clearComposerAttachments();
    setEditingMessage(message);
    setDraft(message.content);
  };

  const handleCancelEdit = () => {
    setEditingMessage(null);
    setDraft("");
    clearComposerAttachments();
  };

  const handleReport = () => {};

  return {
    attachmentError,
    attachments,
    canSend,
    draft,
    isEditing,
    editingMessage,
    fetchNextPage,
    fileInputRef,
    handleAttachmentSelection,
    handleCancelEdit,
    handleDelete,
    handleEditStart,
    handleForward,
    handleRemoveAttachment,
    handleReply,
    handleSend,
    handleReport,
    hasNextPage,
    isFetchingNextPage,
    messages,
    renderedMessages,
    revokeAttachmentPreview,
    setDraft,
  };
}
