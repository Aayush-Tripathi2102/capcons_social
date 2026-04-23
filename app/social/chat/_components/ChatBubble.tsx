import {
  type ChatMessage,
  type ChatParticipant,
} from "@/app/social/chat/_data/chatData";
import { MediaGrid } from "@/components/posts/_editor/media-grid";
import { LinkComponent } from "@/components/posts/_components/LinkComponent";
import { Button } from "@/components/ui/button";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { format, parseISO } from "date-fns";
import { CornerUpLeft, Forward, MoreVerticalIcon, Trash2 } from "lucide-react";
import React from "react";
import type { MediaLink } from "@/components/posts/_components/type";

import {
  chatBubbleActionVariants,
  chatBubbleColumnVariants,
  chatBubbleContentVariants,
  chatBubbleRowVariants,
  chatBubbleShellVariants,
  chatBubbleSurfaceVariants,
  chatReplyPreviewVariants,
  getDeliveryLabel,
  getReplyPreviewText,
  renderLinkedMessageText,
  useLinkMetadata,
  type ChatBubbleClusterPosition,
} from "./utils";

export type { ChatBubbleClusterPosition };
function MetadataLinkRenderer({ linkPreview }: { linkPreview: MediaLink }) {
  const { data, isLoading } = useLinkMetadata(linkPreview);

  if (isLoading) {
    return (
      <div className="mt-3 flex flex-col overflow-hidden rounded-2xl border border-border pointer-events-none w-full max-w-full">
        <div className="w-full h-[140px] bg-foreground/10 animate-pulse" />
        <div className="p-3 space-y-3 bg-background/5">
          <div className="h-3 w-1/4 rounded bg-foreground/10 animate-pulse" />
          <div className="h-4 w-4/5 rounded bg-foreground/10 animate-pulse" />
          <div className="h-3 w-11/12 rounded bg-foreground/10 animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full min-w-0">
      <LinkComponent
        link={data ?? linkPreview}
        // className={cn(
        //   isMe && "border-white/50",
        //   isMe && "[&_[data-link-description]]:!text-white/70",
        //   isMe && "[&_[data-link-domain]]:!text-white/70",
        //   isMe && "[&_[data-link-title]]:!text-white",
        // )}
      />
    </div>
  );
}

export function ChatBubble({
  author,
  clusterPosition,
  isMe,
  message,
  onDelete,
  onForward,
  onReply,
  replyAuthor,
  replyMessage,
  showAuthor = false,
}: {
  author: ChatParticipant;
  clusterPosition: ChatBubbleClusterPosition;
  isMe: boolean;
  message: ChatMessage;
  onDelete: (message: ChatMessage) => void;
  onForward: (message: ChatMessage) => void;
  onReply: (message: ChatMessage) => void;
  replyAuthor?: ChatParticipant;
  replyMessage?: ChatMessage;
  showAuthor?: boolean;
}) {
  const side = isMe ? "me" : "other";
  console.log("message", message);

  return (
    <div
      id={`message-${message.id}`}
      className={chatBubbleRowVariants({ side })}
    >
      <div className={chatBubbleColumnVariants({ side })}>
        {showAuthor &&
        !isMe &&
        (clusterPosition === "single" || clusterPosition === "top") ? (
          <span className="px-1 text-xs font-medium text-muted-foreground">
            {author.name}
          </span>
        ) : null}

        <div className={chatBubbleShellVariants({ side })}>
          <div className={chatBubbleContentVariants({ side })}>
            <div
              className={chatBubbleSurfaceVariants({
                cluster: clusterPosition,
                deleted: message.deletedForEveryone,
                side,
              })}
            >
              {message.forwardedFrom ? (
                <p className="mb-1 text-xs font-semibold opacity-75">
                  Forwarded from{" "}
                  {message.forwardedFrom.handle
                    ? `@${message.forwardedFrom.handle}`
                    : message.forwardedFrom.name}
                </p>
              ) : null}

              {message.replyToId ? (
                <button
                  type="button"
                  className={cn(
                    chatReplyPreviewVariants({ side }),
                    "w-full cursor-pointer hover:opacity-80 transition-opacity",
                  )}
                  onClick={() => {
                    const el = document.getElementById(
                      `message-${message.replyToId}`,
                    );
                    if (el) {
                      el.scrollIntoView({
                        behavior: "smooth",
                        block: "center",
                      });
                      // highlight effect
                      const surface = el.querySelector(
                        '[class*="inline-block min-w-0 max-w-full overflow-hidden"]',
                      );
                      if (surface) {
                        surface.classList.add(
                          "ring-2",
                          "ring-primary",
                          "ring-offset-2",
                          "transition-all",
                          "duration-500",
                        );
                        setTimeout(() => {
                          surface.classList.remove(
                            "ring-2",
                            "ring-primary",
                            "ring-offset-2",
                          );
                        }, 1200);
                      }
                    }
                  }}
                >
                  <p className="mb-1 text-xs font-semibold opacity-70">
                    Replying to {replyAuthor?.name ?? "Message"}
                  </p>
                  <p className="line-clamp-2 text-xs leading-5 opacity-90">
                    {getReplyPreviewText(replyMessage)}
                  </p>
                  {replyMessage?.linkPreview ? (
                    <div className="opacity-80 scale-95 origin-left">
                      <MetadataLinkRenderer
                        linkPreview={replyMessage.linkPreview}
                      />
                    </div>
                  ) : null}
                </button>
              ) : null}

              {message.deletedForEveryone ? (
                <p className="text-sm italic leading-6">
                  This message was deleted
                </p>
              ) : message.text.trim() ? (
                <p className="max-w-full whitespace-pre-line text-sm leading-6 wrap-break-word [word-break:normal]">
                  {renderLinkedMessageText(message.text, isMe)}
                </p>
              ) : null}

              {message.attachments?.length ? (
                <div className="mt-3 max-w-sm">
                  <MediaGrid media={message.attachments} />
                </div>
              ) : null}

              {message?.linkPreview ? (
                <MetadataLinkRenderer linkPreview={message?.linkPreview} />
              ) : null}

              <div
                className={cn(
                  "mt-1 flex items-center gap-1 px-1 text-[11px] text-muted-foreground justify-end",
                  // isMe && "text-zinc-300",
                )}
              >
                <span>{format(parseISO(message.createdAt), "h:mm a")}</span>
                <span>{getDeliveryLabel(message.status)}</span>
              </div>
            </div>
          </div>

         { !message.deletedForEveryone && <div className={chatBubbleActionVariants({ side })}>
            <Menu>
              <MenuTrigger
                render={
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    className="justify-center rounded-full"
                  />
                }
              >
                <MoreVerticalIcon className="size-4" />
              </MenuTrigger>
              <MenuPopup
                align="end"
                className="w-44 data-menu-item:cursor-pointer!"
              >
                <>
                  <MenuItem
                    disabled={message.deletedForEveryone}
                    onClick={() => onReply(message)}
                  >
                    <CornerUpLeft />
                    Reply
                  </MenuItem>
                  <MenuItem
                    disabled={message.deletedForEveryone}
                    onClick={() => onForward(message)}
                  >
                    <Forward />
                    Forward
                  </MenuItem>
                </>
                {isMe && !message.deletedForEveryone && (
                  <MenuItem
                    variant="destructive"
                    onClick={() => onDelete(message)}
                  >
                    <Trash2 />
                    Delete
                  </MenuItem>
                )}
              </MenuPopup>
            </Menu>
          </div>}
        </div>
      </div>
    </div>
  );
}
