"use client";

import {
  CHAT_GROUP_GAP_MINUTES,
  CURRENT_USER_ID,
  createChatLinkPreviewFromText,
  getChatParticipantById,
  getChatThreadById,
  getDemoMessagesForThread,
  getChatMessagePreview,
  type ChatMessage,
  type ChatThreadType,
} from "@/app/social/chat/_data/chatData";
import {
  ChatBubble,
  type ChatBubbleClusterPosition,
} from "@/app/social/chat/_components/ChatBubble";
import ChatHeader from "@/app/social/chat/_components/ChatHeader";
import { EmptyChatInbox } from "@/app/social/chat/_components/EmptyChatInbox";
import { ControlledEditorInput } from "@/app/social/chat/_components/ControlledEditorInput";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectItem,
  SelectPopup,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { addMinutes, format, isSameDay, parseISO } from "date-fns";
import { Forward, Reply, SendIcon, X } from "lucide-react";
import { useParams } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";

function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

function shouldGroupWithNext(current: ChatMessage, next?: ChatMessage) {
  if (!next || current.senderId !== next.senderId) {
    return false;
  }

  const currentTime = parseISO(current.createdAt).getTime();
  const nextTime = parseISO(next.createdAt).getTime();

  return nextTime - currentTime <= CHAT_GROUP_GAP_MINUTES * 60_000;
}

function getClusterPosition({
  groupedWithPrevious,
  groupedWithNext,
}: {
  groupedWithPrevious: boolean;
  groupedWithNext: boolean;
}): ChatBubbleClusterPosition {
  if (!groupedWithPrevious && !groupedWithNext) {
    return "single";
  }

  if (!groupedWithPrevious && groupedWithNext) {
    return "top";
  }

  if (groupedWithPrevious && groupedWithNext) {
    return "middle";
  }

  return "bottom";
}

function ComposerReferenceCard({
  icon,
  label,
  onClear,
  preview,
  title,
}: {
  icon: React.ReactNode;
  label: string;
  onClear: () => void;
  preview: string;
  title: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border bg-muted/40 px-3 py-2">
      <div className="mt-0.5 text-muted-foreground">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </p>
        <p className="text-sm font-medium">{title}</p>
        <p className="line-clamp-2 text-sm text-muted-foreground">{preview}</p>
      </div>
      <Button
        size="icon-xs"
        variant="ghost"
        className="shrink-0 rounded-full"
        onClick={onClear}
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}

export function ChatThreadDemo({ threadType }: { threadType: ChatThreadType }) {
  const params = useParams<{ id: string }>();
  const threadId = typeof params?.id === "string" ? params.id : "";
  const thread = useMemo(() => getChatThreadById(threadId), [threadId]);
  const otherParticipant = useMemo(
    () => (thread ? getChatParticipantById(thread.participantId) : undefined),
    [thread],
  );
  const currentUser = useMemo(
    () => getChatParticipantById(CURRENT_USER_ID),
    [],
  );
  if (!thread || thread.type !== threadType || !otherParticipant || !currentUser) {
    return (
      <div className="h-full w-full">
        <EmptyChatInbox type={threadType} mode="window" />
      </div>
    );
  }

  return (
    <ResolvedChatThreadDemo
      key={thread.id}
      currentUser={currentUser}
      otherParticipant={otherParticipant}
      thread={thread}
      threadType={threadType}
    />
  );
}

function ResolvedChatThreadDemo({
  currentUser,
  otherParticipant,
  thread,
  threadType,
}: {
  currentUser: NonNullable<ReturnType<typeof getChatParticipantById>>;
  otherParticipant: NonNullable<ReturnType<typeof getChatParticipantById>>;
  thread: NonNullable<ReturnType<typeof getChatThreadById>>;
  threadType: ChatThreadType;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    getDemoMessagesForThread(thread.id),
  );
  const [draft, setDraft] = useState("");
  const [replyToId, setReplyToId] = useState<string | null>(null);
  const [forwardMessageId, setForwardMessageId] = useState<string | null>(null);
  const [selectedSenderId, setSelectedSenderId] = useState(CURRENT_USER_ID);
  const [sendGapMinutes, setSendGapMinutes] = useState("0");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const messageMap = useMemo(
    () => new Map(messages.map((message) => [message.id, message])),
    [messages],
  );

  const senderOptions = useMemo(
    () => [currentUser, otherParticipant].filter(isDefined),
    [currentUser, otherParticipant],
  );

  const replyMessage = replyToId ? messageMap.get(replyToId) : undefined;
  const forwardMessage = forwardMessageId
    ? messageMap.get(forwardMessageId)
    : undefined;
  const replyAuthor = replyMessage
    ? getChatParticipantById(replyMessage.senderId)
    : undefined;
  const forwardAuthor = forwardMessage
    ? getChatParticipantById(forwardMessage.senderId)
    : undefined;

  const renderedMessages = useMemo(
    () =>
      messages.map((message, index) => {
        const previousMessage = messages[index - 1];
        const nextMessage = messages[index + 1];
        const groupedWithPrevious =
          previousMessage ? shouldGroupWithNext(previousMessage, message) : false;
        const groupedWithNext = shouldGroupWithNext(message, nextMessage);

        return {
          clusterPosition: getClusterPosition({
            groupedWithPrevious,
            groupedWithNext,
          }),
          message,
          previousMessage,
          replyAuthor: message.replyToId
            ? getChatParticipantById(messageMap.get(message.replyToId)?.senderId ?? "")
            : undefined,
          replyMessage: message.replyToId
            ? messageMap.get(message.replyToId)
            : undefined,
          shouldShowDateDivider:
            !previousMessage ||
            !isSameDay(
              parseISO(previousMessage.createdAt),
              parseISO(message.createdAt),
            ),
        };
      }),
    [messageMap, messages],
  );

  const selectedSender =
    senderOptions.find((participant) => participant.id === selectedSenderId) ??
    currentUser;

  const handleReply = (message: ChatMessage) => {
    setReplyToId(message.id);
    setForwardMessageId(null);
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const handleForward = (message: ChatMessage) => {
    if (message.deletedForEveryone) {
      return;
    }

    setForwardMessageId(message.id);
    setReplyToId(null);
    setDraft(message.text);
    setTimeout(() => {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  };

  const handleDelete = (message: ChatMessage) => {
    setMessages((currentMessages) =>
      currentMessages.map((currentMessage) =>
        currentMessage.id === message.id
          ? { ...currentMessage, deletedForEveryone: true }
          : currentMessage,
      ),
    );
  };

  const handleSendSubmit = (text: string) => {
    const rawContent = text.trim();
    if (!rawContent) {
      return;
    }

    const gapMinutes = Number(sendGapMinutes) || 0;
    const latestMessage = messages[messages.length - 1];
    const latestTimestamp = latestMessage
      ? parseISO(latestMessage.createdAt)
      : new Date();
    const createdAt = addMinutes(
      latestTimestamp > new Date() ? latestTimestamp : new Date(),
      gapMinutes,
    ).toISOString();

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `${thread.id}-${Date.now()}`,
        threadId: thread.id,
        senderId: selectedSender.id,
        text: rawContent,
        createdAt,
        status: selectedSender.id === CURRENT_USER_ID ? "sent" : "read",
        linkPreview: createChatLinkPreviewFromText(rawContent),
        replyToId: replyToId ?? undefined,
        forwardedFrom:
          forwardMessage && forwardAuthor
            ? {
                name: forwardAuthor.name,
                handle: forwardAuthor.handle,
              }
            : undefined,
      },
    ]);

    setDraft("");
    setReplyToId(null);
    setForwardMessageId(null);
    setSendGapMinutes("0");
  };

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <ChatHeader profile={otherParticipant} type={threadType} username={thread.id} />

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 scrollbar-hidden">
        {renderedMessages.map(
          ({
            clusterPosition,
            message,
            replyAuthor: messageReplyAuthor,
            replyMessage: resolvedReplyMessage,
            shouldShowDateDivider,
          }) => {
            const author = getChatParticipantById(message.senderId);

            if (!author) {
              return null;
            }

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
                  isMe={message.senderId === CURRENT_USER_ID}
                  message={message}
                  onDelete={handleDelete}
                  onForward={handleForward}
                  onReply={handleReply}
                  replyAuthor={messageReplyAuthor}
                  replyMessage={resolvedReplyMessage}
                  showAuthor={threadType === "circle"}
                />
              </React.Fragment>
            );
          },
        )}
        <div ref={endRef} className="h-0 shrink-0" />
      </div>

      <div className="shrink-0 border-t bg-background p-4">
        <div className="mx-auto flex max-w-5xl flex-col gap-3">
          {replyMessage ? (
            <ComposerReferenceCard
              icon={<Reply className="size-4" />}
              label="Reply"
              onClear={() => setReplyToId(null)}
              preview={getChatMessagePreview(replyMessage)}
              title={replyAuthor?.name ?? "Message"}
            />
          ) : null}

          {forwardMessage && forwardAuthor ? (
            <ComposerReferenceCard
              icon={<Forward className="size-4" />}
              label="Forward"
              onClear={() => setForwardMessageId(null)}
              preview={getChatMessagePreview(forwardMessage)}
              title={forwardAuthor.name}
            />
          ) : null}

          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={selectedSenderId}
                onValueChange={(value) => {
                  if (value) {
                    setSelectedSenderId(value);
                  }
                }}
              >
                <SelectTrigger className="w-44" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  {senderOptions.map((participant) => (
                    <SelectItem key={participant.id} value={participant.id}>
                      {participant.name}
                    </SelectItem>
                  ))}
                </SelectPopup>
              </Select>

              <Select
                value={sendGapMinutes}
                onValueChange={(value) => {
                  setSendGapMinutes(value ?? "0");
                }}
              >
                <SelectTrigger className="w-40" size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectPopup>
                  <SelectItem value="0">No gap</SelectItem>
                  <SelectItem value="2">+2 minutes</SelectItem>
                  <SelectItem value="6">+6 minutes</SelectItem>
                  <SelectItem value="15">+15 minutes</SelectItem>
                </SelectPopup>
              </Select>

              <p className="text-xs text-muted-foreground">
                Same sender within {CHAT_GROUP_GAP_MINUTES} minutes stays grouped.
              </p>
            </div>

            <ControlledEditorInput
              value={draft}
              onChange={(text) => setDraft(text)}
              onSubmit={(text) => handleSendSubmit(text)}
              placeholder={`Message as ${selectedSender.name}...`}
              variant={"subtle"}
              size="sm"
              showToolbar={false}
              rightSection={
                <Button
                  disabled={!draft.trim()}
                  size="icon"
                  type="button"
                  onClick={() => handleSendSubmit(draft)}
                  className="rounded-full shadow-sm flex items-center justify-center"
                >
                  <SendIcon className="size-4 -ml-1!" />
                </Button>
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
