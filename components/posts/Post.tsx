"use client";

import { demoXPost } from "@/lib/demo";
import { cn } from "@/lib/utils";
import {
  Heart,
  MessageCircle,
  Repeat2,
  Share,
  Bookmark,
  AlertCircle,
} from "lucide-react";
import { useState } from "react";
import { QuoteComponent } from "./_components/QuoteComponent";
import { RepostComponent } from "./_components/RepostComponent";
import { NestedMedia } from "./_components/NestedComponent";
import { XPostProps } from "./_components/type";
import { PostLinkPreview } from "./PostLinkPreview";
import { TFeedResponse } from "@/hooks/api";
import Image from "next/image";

function VerifiedBadge({ type = "blue" }: { type?: "blue" | "gold" | "gray" }) {
  const color =
    type === "gold" ? "#F4AF37" : type === "gray" ? "#8B98A5" : "#1D9BF0";
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill={color}>
      <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" />
    </svg>
  );
}

export function XPost({ data }: { data: TFeedResponse["items"][number] }) {
  const resolved = data;
  console.log(data);

  const {
    source_type,
    source_id,
    likes_count,
    comment_count,
    shares,
    content,
    comments,
    _id,
    author_id,
    author_type,
    circle_id,
    created_at,
    edited_at,
    reshare_pid,
    tags,
    image,
    is_liked,
    is_bookmarked,
    is_poll,
    poll,
  } = resolved ?? {};

  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);

  if (!content) return null;

  const textContent = 'content' in content 
    ? content.content 
    : 'description' in content 
      ? content.description 
      : 'details' in content 
        ? content.details 
        : undefined;

  return (
    <div className={cn("border-t! border-border! bg-card p-4")}>
      {/* Pinned / Promoted / Repost meta */}
      {/* {pinned && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          📌 Pinned post
        </p>
      )}
      {promoted && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          ✦ Promoted
        </p>
      )}
      {mediaType === "repost" && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          <Repeat2 className="h-3 w-3" /> {author} reposted
        </p>
      )} */}

      <div className="flex gap-3">
        {/* Avatar */}
        {content.author_pfp && (
          <div className="h-10 w-10 rounded-full relative bg-foreground text-background flex items-center justify-center font-semibold text-sm shrink-0 rounded-full overflow-hidden">
            <Image
              src={content?.author_pfp}
              alt="pfp-image"
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Header row */}
          {(content.author_name || content.author_slug || created_at) && (
            <div className="flex items-center gap-1 flex-wrap">
              {content.author_name && (
                <span className="font-bold text-sm">{content.author_name}</span>
              )}
              {content.author_slug && (
                <span className="text-muted-foreground text-sm">
                  @{content.author_slug}
                </span>
              )}
              {created_at && (
                <span className="text-muted-foreground text-sm">
                  · {new Date(created_at).toLocaleDateString()}
                </span>
              )}
            </div>
          )}

          {/* Reply-to context */}
          {/* {replyTo && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Replying to <span className="text-blue-500">{replyTo}</span>
            </p>
          )} */}

          {/* Labels */}
          {/* {labels && labels.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1">
              {labels.map((label) => (
                <span
                  key={label}
                  className="text-xs px-2 py-0.5 rounded-full border border-border text-muted-foreground"
                >
                  {label}
                </span>
              ))}
            </div>
          )} */}

          {/* Content */}
          {textContent && (
            <p className="text-sm mt-1 whitespace-pre-wrap">
              {textContent}
            </p>
          )}

          {/* Link Preview — only shown if no other rich media */}
          {/* {!media && content && <PostLinkPreview content={content} />}

          {media && (
            <>
              {sensitive && !sensitiveRevealed ? (
                <div
                  className="mt-3 rounded-2xl border border-border bg-muted/40 flex flex-col items-center justify-center gap-2 py-10 cursor-pointer"
                  onClick={() => setSensitiveRevealed(true)}
                >
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs text-muted-foreground font-medium">
                    Sensitive content — tap to reveal
                  </p>
                </div>
              ) : (
                <>
                  {mediaType === "repost" && media.originalPost && (
                    <RepostComponent original={media.originalPost} />
                  )}
                  {mediaType === "quote" && media.originalPost && (
                    <QuoteComponent original={media.originalPost} />
                  )}

                  {mediaType !== "repost" && mediaType !== "quote" && (
                    <NestedMedia media={media} mediaType={mediaType} />
                  )}
                </>
              )}
            </>
          )} */}
          {/* 
          {(replies || retweets || likes || views || bookmarks) && (
            <div className="flex items-center justify-between mt-3 text-muted-foreground max-w-md">
              {replies !== undefined && (
                <button
                  aria-label="Reply"
                  className="flex items-center gap-1.5 hover:text-blue-500 transition-colors text-xs cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{replies}</span>
                </button>
              )}
              {retweets !== undefined && (
                <button
                  aria-label="Repost"
                  className="flex items-center gap-1.5 hover:text-green-500 transition-colors text-xs cursor-pointer"
                >
                  <Repeat2 className="h-4 w-4" />
                  <span>{retweets}</span>
                </button>
              )}
              {likes !== undefined && (
                <button
                  aria-label="Like"
                  className="flex items-center gap-1.5 hover:text-pink-500 transition-colors text-xs cursor-pointer"
                >
                  <Heart className="h-4 w-4" />
                  <span>{likes}</span>
                </button>
              )}
              {views !== undefined && (
                <button
                  aria-label="Views"
                  className="flex items-center gap-1.5 hover:text-blue-500 transition-colors text-xs cursor-pointer"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M3 12h4l3 8 4-16 3 8h4" />
                  </svg>
                  <span>{views}</span>
                </button>
              )}
              {bookmarks !== undefined && (
                <button
                  aria-label="Bookmark"
                  className="flex items-center gap-1.5 hover:text-blue-500 transition-colors text-xs cursor-pointer"
                >
                  <Bookmark className="h-4 w-4" />
                  <span>{bookmarks}</span>
                </button>
              )}
              {bookmarks === undefined && (
                <button
                  aria-label="Bookmark"
                  className="hover:text-blue-500 transition-colors cursor-pointer"
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              )}
              <button
                aria-label="Share"
                className="hover:text-blue-500 transition-colors cursor-pointer"
              >
                <Share className="h-4 w-4" />
              </button>
            </div>
          )} */}
        </div>
      </div>
    </div>
  );
}
