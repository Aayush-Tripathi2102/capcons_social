"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { format, isSameDay, parseISO } from "date-fns";
import { Paperclip, SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ControlledEditorInput } from "@/app/social/chat/_components/ControlledEditorInput";
import ChatHeader from "@/app/social/chat/_components/ChatHeader";
import { ChatBubble } from "@/app/social/chat/_components/ChatBubble";
import type { ChatBubbleClusterPosition } from "@/app/social/chat/_components/ChatBubble";
import { MediaGrid } from "@/components/posts/_editor/media-grid";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";

import { useGetChatHistory } from "@/hooks/api/chat/queries";
import { ContentType, useUploadFileMulti } from "@/hooks/api";
import { localStorageService } from "@/lib/localStorage";
import { cn, generateUUID } from "@/lib/utils";

import {
  createChatSender,
  deleteMessages,
  getRealtimeClient,
  listenDeletes,
  listenEdits,
  listenMessages,
  listenReads,
  markRead,
} from "./hooks/realtimeClient";

import type {
  ChatAttachment,
  ChatMessage,
  ChatMessageStatus,
  ChatParticipant,
  ChatThreadType,
} from "@/app/social/chat/_data/chatData";
import {
  CHAT_GROUP_GAP_MINUTES,
  createChatAttachmentsFromObjectLinks,
  createChatLinkPreviewFromText,
} from "@/app/social/chat/_data/chatData";
import type { MsgPayload, TChatHistoryMessage } from "@/hooks/api/chat/types";

function getMessageStatusFromPayload(message: {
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

function doesMessageMatchId(message: ChatMessage, messageId: string) {
  return message.id === messageId || message.serverMessageId === messageId;
}

function getHistoryMessageStatus(
  message: TChatHistoryMessage,
): ChatMessageStatus {
  return getMessageStatusFromPayload(message);
}

function mapHistoryMessage(message: TChatHistoryMessage): ChatMessage {
  return {
    id: message._id,
    serverMessageId: message._id,
    threadId: message.room_id,
    senderId: message.from,
    isMe: message.isMe,
    text: message.content,
    createdAt: message.sent_at,
    deletedForEveryone: message.deleted_by_sender,
    status: getHistoryMessageStatus(message),
    attachments: createChatAttachmentsFromObjectLinks(message.object_links),
    linkPreview: createChatLinkPreviewFromText(message.content),
  };
}

function getMergedStatus(
  apiStatus?: ChatMessageStatus,
  localStatus?: ChatMessageStatus,
): ChatMessageStatus | undefined {
  if (!apiStatus) {
    return localStatus;
  }

  if (!localStatus) {
    return apiStatus;
  }

  if (apiStatus === "read" || localStatus === "read") {
    return "read";
  }

  if (apiStatus === "delivered" || localStatus === "delivered") {
    return "delivered";
  }

  if (apiStatus === "sent" || localStatus === "sent") {
    return "sent";
  }

  if (apiStatus === "sending" || localStatus === "sending") {
    return "sending";
  }

  return localStatus;
}

function mergeMessages(
  apiMessage: ChatMessage,
  localMessage: ChatMessage,
): ChatMessage {
  return {
    ...apiMessage,
    ...localMessage,
    status: getMergedStatus(apiMessage.status, localMessage.status) ?? "sent",
    serverMessageId: localMessage.serverMessageId ?? apiMessage.serverMessageId,
    attachments: localMessage.attachments?.length
      ? localMessage.attachments
      : apiMessage.attachments,
    linkPreview: localMessage.linkPreview ?? apiMessage.linkPreview,
  };
}

function upsertMessage(
  previousMessages: ChatMessage[],
  nextMessage: ChatMessage,
) {
  const messageIndex = previousMessages.findIndex(
    (message) => message.id === nextMessage.id,
  );

  if (messageIndex === -1) {
    return [...previousMessages, nextMessage];
  }

  const nextMessages = [...previousMessages];
  nextMessages[messageIndex] = {
    ...nextMessages[messageIndex],
    ...nextMessage,
    status:
      getMergedStatus(nextMessages[messageIndex].status, nextMessage.status) ??
      nextMessage.status,
    serverMessageId:
      nextMessage.serverMessageId ?? nextMessages[messageIndex].serverMessageId,
    attachments: nextMessage.attachments?.length
      ? nextMessage.attachments
      : nextMessages[messageIndex].attachments,
  };
  return nextMessages;
}

function markOutgoingMessagesAsRead(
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

function mapRealtimeMessage(
  payload: MsgPayload,
  currentUserId: string,
): ChatMessage {
  return {
    id: payload.sender_msg_id || payload._id || generateUUID(),
    serverMessageId: payload._id,
    threadId: payload.room_id,
    senderId: payload.from,
    isMe: payload.from === currentUserId,
    text: payload.content,
    createdAt: payload.sent_at ?? new Date().toISOString(),
    status: getMessageStatusFromPayload(payload),
    attachments: createChatAttachmentsFromObjectLinks(payload.object_links),
    linkPreview: createChatLinkPreviewFromText(payload.content),
  };
}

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

function revokeAttachmentPreview(attachment: ChatAttachment) {
  if (attachment.previewUrl.startsWith("blob:")) {
    URL.revokeObjectURL(attachment.previewUrl);
  }
}

export function ResolvedChatThread({
  currentUser,
  otherParticipant,
  threadType,
  roomId,
  otherPersonUserId,
  isRealtimeReady,
  realtimeError,
}: {
  currentUser: ChatParticipant;
  otherParticipant: ChatParticipant;
  threadType: ChatThreadType;
  roomId: string;
  otherPersonUserId: string;
  isRealtimeReady: boolean;
  realtimeError?: string | null;
}) {
  const {
    data: chatHistory,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetChatHistory({
    room_id: roomId,
    user_id: otherParticipant.id,
    limit: 10,
  });
  const { mutateAsync: uploadFile } = useUploadFileMulti("useruploaded/posts");

  const [localMessages, setLocalMessages] = useState<ChatMessage[]>([]);
  const [deletedMessageIds, setDeletedMessageIds] = useState<Set<string>>(
    new Set(),
  );
  const [draft, setDraft] = useState("");
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);

  const endRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastHistoryReadAckRef = useRef<string | null>(null);

  const apiMessages = useMemo(
    () =>
      chatHistory?.pages?.flatMap((page) =>
        (page.data?.messages || []).map(mapHistoryMessage),
      ) || [],
    [chatHistory],
  );

  const messages = useMemo(() => {
    const map = new Map<string, ChatMessage>();

    for (const message of apiMessages) {
      map.set(message.id, message);
    }

    for (const message of localMessages) {
      const existingMessage = map.get(message.id);
      map.set(
        message.id,
        existingMessage ? mergeMessages(existingMessage, message) : message,
      );
    }

    // Apply deletions that came in via dcmsg/delmsg events.
    // This covers messages that live only in apiMessages (history) and were
    // never added to localMessages, so a simple .map() on localMessages
    // would silently skip them.
    for (const [, message] of map) {
      if (
        deletedMessageIds.has(message.id) ||
        (message.serverMessageId &&
          deletedMessageIds.has(message.serverMessageId))
      ) {
        map.set(message.id, {
          ...message,
          text: "",
          attachments: [],
          deletedForEveryone: true,
          linkPreview: undefined,
        });
      }
    }

    return Array.from(map.values()).sort(
      (firstMessage, secondMessage) =>
        new Date(firstMessage.createdAt).getTime() -
        new Date(secondMessage.createdAt).getTime(),
    );
  }, [apiMessages, localMessages, deletedMessageIds]);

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
          clusterPosition,
          message,
          shouldShowDateDivider:
            !previousMessage ||
            !isSameDay(
              parseISO(previousMessage.createdAt),
              parseISO(message.createdAt),
            ),
        };
      }),
    [messages],
  );

  const isUploadingAttachment = attachments.some(
    (attachment) => attachment.isUploading,
  );
  const canSend =
    (draft.trim().length > 0 || attachments.length > 0) &&
    !isUploadingAttachment &&
    isRealtimeReady;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  useEffect(() => {
    return () => {
      attachments.forEach(revokeAttachmentPreview);
    };
  }, [attachments]);

  useEffect(() => {
    if (!isRealtimeReady) {
      return;
    }

    const client = getRealtimeClient();

    if (!client) {
      return;
    }

    const latestUnreadHistoryMessage = [...apiMessages]
      .reverse()
      .find(
        (message) =>
          message.senderId !== currentUser.id && message.status !== "read",
      );

    if (!latestUnreadHistoryMessage) {
      return;
    }

    const ackKey = `${roomId}:${latestUnreadHistoryMessage.id}`;

    if (lastHistoryReadAckRef.current === ackKey) {
      return;
    }

    lastHistoryReadAckRef.current = ackKey;

    void markRead(client, {
      ack_type: "ackread",
      room_id: roomId,
      to: latestUnreadHistoryMessage.senderId,
    });
  }, [apiMessages, currentUser.id, isRealtimeReady, roomId]);

  useEffect(() => {
    if (!isRealtimeReady) {
      return;
    }

    const client = getRealtimeClient();

    if (!client) {
      return;
    }

    const offMessage = listenMessages(client, async (payload) => {
      if (payload.room_id !== roomId) {
        return;
      }

      const nextMessage = mapRealtimeMessage(payload, currentUser.id);

      setLocalMessages((previousMessages) =>
        upsertMessage(previousMessages, nextMessage),
      );

      if (!nextMessage.isMe) {
        await markRead(client, {
          ack_type: "ackread",
          room_id: payload.room_id,
          to: payload.from,
        });
      }
    });

    const offEdit = listenEdits(client, (payload) => {
      setLocalMessages((previousMessages) =>
        previousMessages.map((message) =>
          doesMessageMatchId(message, payload.message_id)
            ? {
                ...message,
                text: payload.content,
                deletedForEveryone: false,
                linkPreview: createChatLinkPreviewFromText(payload.content),
              }
            : message,
        ),
      );
    });

    const offRead = listenReads(client, (payload) => {
      if (payload.room_id !== roomId) {
        return;
      }

      setLocalMessages((previousMessages) =>
        markOutgoingMessagesAsRead(
          previousMessages,
          apiMessages,
          currentUser.id,
        ),
      );
    });

    const offDelete = listenDeletes(client, (payload) => {
      // Add all incoming deleted IDs to the set — this ensures API messages
      // (which are never in localMessages) also get marked as deleted.
      setDeletedMessageIds(
        (prev) => new Set([...prev, ...payload.message_ids]),
      );

      // Also update localMessages so WS-received messages in this session
      // get the full deleted shape immediately.
      const deletedIds = new Set(payload.message_ids);
      setLocalMessages((previousMessages) =>
        previousMessages.map((message) =>
          deletedIds.has(message.id) ||
          (message.serverMessageId
            ? deletedIds.has(message.serverMessageId)
            : false)
            ? {
                ...message,
                text: "",
                attachments: [],
                deletedForEveryone: true,
                linkPreview: undefined,
              }
            : message,
        ),
      );
    });

    return () => {
      offMessage();
      offEdit();
      offRead();
      offDelete();
    };
  }, [apiMessages, currentUser.id, isRealtimeReady, roomId]);

  const clearComposerAttachments = () => {
    attachments.forEach(revokeAttachmentPreview);
    setAttachments([]);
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
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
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
    console.log("client", client);
    const content =
      typeof submittedText === "string" ? submittedText.trim() : draft.trim();
    console.log("content", content);
    const uploadedObjectLinks = attachments
      .filter((attachment) => !attachment.isUploading)
      .map((attachment) => attachment.url)
      .filter(Boolean);
    console.log("uploadedObjectLinks", uploadedObjectLinks);
    console.log("roomId", roomId);

    if (!client || (!content && uploadedObjectLinks.length === 0) || !roomId) {
      console.log("inside if(returning)");
      return;
    }

    const senderId = localStorageService.getActiveUserId() ?? currentUser.id;
    const send = createChatSender(client, {
      senderId,
      roomId,
      defaultTo: otherPersonUserId,
    });
    const id = generateUUID();
    const optimisticMessage: ChatMessage = {
      id,
      threadId: roomId,
      senderId,
      isMe: true,
      text: content,
      createdAt: new Date().toISOString(),
      status: "sending",
      attachments: createChatAttachmentsFromObjectLinks(uploadedObjectLinks),
      linkPreview: createChatLinkPreviewFromText(content),
    };
    console.log("optimisticMessage", optimisticMessage);

    setLocalMessages((previousMessages) => [
      ...previousMessages,
      optimisticMessage,
    ]);
    setDraft("");
    clearComposerAttachments();

    try {
      await send({
        content,
        object_links: uploadedObjectLinks,
        sender_msg_id: id,
        type: threadType === "circle" ? "group" : "dm",
      });

      setLocalMessages((previousMessages) =>
        previousMessages.map((message) =>
          message.id === id && message.status === "sending"
            ? { ...message, status: "sent" }
            : message,
        ),
      );
    } catch (error) {
      console.error("Send failed:", error);
      setLocalMessages((previousMessages) =>
        previousMessages.map((message) =>
          message.id === id ? { ...message, status: "failed" } : message,
        ),
      );
    }
  };

  const handleDelete = async (message: ChatMessage) => {
    const client = getRealtimeClient();

    if (!client || !roomId) {
      return;
    }

    // Collect all IDs this message is known by so we can match it
    // regardless of whether it came from history (id = _id) or
    // was received live this session (id = sender_msg_id).
    const allIds = [
      message.id,
      ...(message.serverMessageId ? [message.serverMessageId] : []),
    ];

    // Optimistic: mark deleted in the shared set (covers apiMessages too)
    setDeletedMessageIds((prev) => new Set([...prev, ...allIds]));

    try {
      await deleteMessages(client, {
        message_ids: [message.serverMessageId ?? message.id],
        type: threadType === "circle" ? "room" : "dm",
        room_id: roomId,
        from: currentUser.id,
        to: otherPersonUserId,
      });
    } catch (error) {
      console.error("Delete failed:", error);
      // Rollback
      setDeletedMessageIds((prev) => {
        const next = new Set(prev);
        allIds.forEach((id) => next.delete(id));
        return next;
      });
    }
  };

  const handleForward = () => {};
  const handleReply = () => {};

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <ChatHeader
        profile={otherParticipant}
        username={otherPersonUserId}
        type={threadType}
      />

      <InfiniteScroll
        virtualized={false}
        reverse={true}
        items={renderedMessages}
        isLoading={isFetchingNextPage}
        hasNextPage={!!hasNextPage}
        onLoadMore={() => {
          void fetchNextPage();
        }}
        getItemKey={(item) => item.message.id}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 scrollbar-hidden pb-16"
        itemClassName="shrink-0"
        endMessage={null}
        renderItem={({ clusterPosition, message, shouldShowDateDivider }) => {
          const author =
            message.senderId === currentUser.id
              ? currentUser
              : otherParticipant;

          return (
            <React.Fragment key={message.id}>
              {shouldShowDateDivider ? (
                <div className="flex justify-center py-2">
                  <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {format(parseISO(message.createdAt), "EEE, d MMM")}
                  </span>
                </div>
              ) : null}

              <ChatBubble
                author={author}
                clusterPosition={clusterPosition}
                isMe={message.senderId === currentUser.id}
                message={message}
                onDelete={handleDelete}
                onForward={handleForward}
                onReply={handleReply}
                showAuthor={threadType === "circle"}
              />
            </React.Fragment>
          );
        }}
      />
      <div ref={endRef} className="h-0 shrink-0 bg-transparent!" />

      <div className="shrink-0 absolute bottom-18 lg:bottom-2 w-full bg-transparent!">
        <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 bg-transparent!">
          {realtimeError ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {realtimeError}
            </div>
          ) : null}

          <input
            ref={fileInputRef}
            accept="image/*,video/*"
            className="hidden"
            multiple
            type="file"
            onChange={(event) => {
              void handleAttachmentSelection(event);
            }}
          />

          <ControlledEditorInput
            value={draft}
            onChange={(text) => setDraft(text)}
            onSubmit={(text) => {
              void handleSend(text);
            }}
            canSubmit={canSend}
            placeholder={
              isRealtimeReady
                ? `Message ${otherParticipant.name}`
                : "Connecting..."
            }
            variant="subtle"
            size="sm"
            showToolbar={false}
            rightSection={
              <div className="flex items-center gap-2">
                <Button
                  disabled={attachments.length >= 4 || !isRealtimeReady}
                  size="icon"
                  type="button"
                  variant="ghost"
                  className="rounded-full"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip className="size-4" />
                </Button>
                <Button
                  disabled={!canSend}
                  size="icon"
                  type="button"
                  onClick={() => {
                    console.log("before handle send");
                    void handleSend();
                    console.log("after handle send");
                  }}
                  className="rounded-full shadow-sm flex items-center justify-center"
                >
                  <SendIcon className="size-4 -ml-1!" />
                </Button>
              </div>
            }
            bottomSection={
              attachments.length || attachmentError ? (
                <div className="flex w-full flex-col gap-3">
                  {attachments.length ? (
                    <div className="w-full">
                      <MediaGrid
                        media={attachments}
                        onRemove={handleRemoveAttachment}
                      />
                    </div>
                  ) : null}
                  {attachmentError ? (
                    <p className="text-sm text-destructive">
                      {attachmentError}
                    </p>
                  ) : null}
                </div>
              ) : null
            }
            classNames={{
              toolbar: "items-start",
              editor: "bg-transparent! backdrop-blur-xs! ",
            }}
            className={cn(!isRealtimeReady && "opacity-70")}
          />
        </div>
      </div>
    </div>
  );
}
