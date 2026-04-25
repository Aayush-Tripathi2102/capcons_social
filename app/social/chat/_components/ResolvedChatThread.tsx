"use client";

import React from "react";
import { Paperclip, SendIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AttachmentCleanupBridge } from "@/app/social/chat/_components/AttachmentCleanupBridge";
import { ControlledEditorInput } from "@/app/social/chat/_components/ControlledEditorInput";
import { PendingChatEditGuard } from "@/app/social/chat/_components/PendingChatEditGuard";
import ChatHeader from "@/app/social/chat/_components/ChatHeader";
import { ChatBubble } from "@/app/social/chat/_components/ChatBubble";
import { MediaGrid } from "@/components/posts/_editor/media-grid";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import { cn, generateUUID } from "@/lib/utils";
import type {
  ChatParticipant,
  ChatThreadType,
} from "@/app/social/chat/_data/chatData";
import { useResolvedChatThread } from "./hooks/useResolvedChatThread";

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
    attachmentError,
    attachments,
    canSend,
    draft,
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
    hasNextPage,
    isEditing,
    isFetchingNextPage,
    messages,
    renderedMessages,
    revokeAttachmentPreview,
    setDraft,
  } = useResolvedChatThread({
    currentUser,
    isRealtimeReady,
    otherParticipant,
    otherPersonUserId,
    roomId,
    threadType,
  });

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <AttachmentCleanupBridge
        attachments={attachments}
        revokeAttachmentPreview={revokeAttachmentPreview}
      />
      <PendingChatEditGuard when={isEditing} onDiscard={handleCancelEdit} />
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
        getItemKey={generateUUID}
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-4 scrollbar-hidden pb-36 lg:pb-22"
        itemClassName="shrink-0"
        endMessage={null}
        renderItem={({
          author,
          clusterPosition,
          dateDividerLabel,
          isMe,
          message,
          showAuthor,
        }) => {
          return (
            <React.Fragment key={generateUUID()}>
              {dateDividerLabel ? (
                <div className="flex justify-center py-2">
                  <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                    {dateDividerLabel}
                  </span>
                </div>
              ) : null}

              <ChatBubble
                author={author}
                clusterPosition={clusterPosition}
                isMe={isMe}
                message={message}
                onDelete={handleDelete}
                onForward={handleForward}
                onReply={handleReply}
                onEdit={handleEditStart}
                showAuthor={showAuthor}
              />
            </React.Fragment>
          );
        }}
      />
      <div
        key={messages[messages.length - 1]?.id || "empty"}
        ref={(node) => {
          node?.scrollIntoView({ behavior: "smooth" });
        }}
        className="h-0 shrink-0 bg-transparent!"
      />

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
                ? editingMessage
                  ? "Edit message"
                  : `Message ${otherParticipant.name}`
                : "Connecting..."
            }
            variant="subtle"
            size="sm"
            showToolbar={false}
            topSection={
              editingMessage ? (
                <div className="flex w-full items-center justify-between rounded-t-xl bg-background/5 px-3 py-2 text-xs text-muted-foreground border-b border-border/50">
                  <span>Editing message</span>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="hover:text-foreground transition-colors font-medium"
                  >
                    Cancel
                  </button>
                </div>
              ) : undefined
            }
            rightSection={
              <div className="flex items-center gap-2">
                <Button
                  disabled={
                    isEditing || attachments.length >= 4 || !isRealtimeReady
                  }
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
                    void handleSend();
                  }}
                  className="rounded-full shadow-sm flex items-center justify-center"
                >
                  <SendIcon className="size-4 -ml-1!" />
                </Button>
              </div>
            }
            bottomSection={
              !isEditing && (attachments.length || attachmentError) ? (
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
