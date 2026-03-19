"use client";

import { demoXPost } from "@/lib/demo";
import { cn, formatDate } from "@/lib/utils";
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
import Image from "next/image";
import { useCreatePost, useToggleBookmark, useToggleLike } from "@/hooks/api";
import CommentsDialog from "./CommentsDialog";
import { localStorageService } from "@/lib/localStorage";
import NumberFlow, { continuous, type Format } from "@number-flow/react";

const format: Format = {
  notation: "compact",
  compactDisplay: "short",
  roundingMode: "trunc",
};

export function VerifiedBadge({
  type = "blue",
}: {
  type?: "blue" | "gold" | "gray";
}) {
  const color =
    type === "gold" ? "#F4AF37" : type === "gray" ? "#8B98A5" : "#1D9BF0";
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill={color}>
      <path d="M22.5 12.5c0-1.58-.875-2.95-2.148-3.6.154-.435.238-.905.238-1.4 0-2.21-1.71-3.998-3.818-3.998-.47 0-.92.084-1.336.25C14.818 2.415 13.51 1.5 12 1.5s-2.816.917-3.437 2.25c-.415-.165-.866-.25-1.336-.25-2.11 0-3.818 1.79-3.818 4 0 .494.083.964.237 1.4-1.272.65-2.147 2.018-2.147 3.6 0 1.495.782 2.798 1.942 3.486-.02.17-.032.34-.032.514 0 2.21 1.708 4 3.818 4 .47 0 .92-.086 1.335-.25.62 1.334 1.926 2.25 3.437 2.25 1.512 0 2.818-.916 3.437-2.25.415.163.865.248 1.336.248 2.11 0 3.818-1.79 3.818-4 0-.174-.012-.344-.033-.513 1.158-.687 1.943-1.99 1.943-3.484zm-6.616-3.334l-4.334 6.5c-.145.217-.382.334-.625.334-.143 0-.288-.04-.416-.126l-.115-.094-2.415-2.415c-.293-.293-.293-.768 0-1.06s.768-.294 1.06 0l1.77 1.767 3.825-5.74c.23-.345.696-.436 1.04-.207.346.23.44.696.21 1.04z" />
    </svg>
  );
}

export function XPost({ data }: XPostProps) {
  const resolved = data ?? (demoXPost as XPostProps["data"]);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const { mutateAsync: likeFeed, isPending: isLikePending } = useToggleLike();
  const [isBookmarked, setIsBookmarked] = useState(resolved?.isBookmarked);
  const { mutateAsync: toggleBookmark, isPending: isBookmarkPending } =
    useToggleBookmark();
  const { mutateAsync: createRepost, isPending: isRepostPending } =
    useCreatePost();

  const {
    author,
    username,
    avatar,
    content,
    time,
    likes,
    retweets,
    replies,
    views,
    verified,
    verifiedType = "blue",
    mediaType,
    media,
    pinned,
    promoted,
    sensitive,
    labels,
    replyTo,
    isPoll,
    isVoted,
    bookmarks,
    isRetweeted,
    voteOptionId,
    object_links: objectLinks,
  } = resolved ?? {};


  const handleLike = async () => {
    if (!resolved?.id || !resolved?.sourceType) return;
    await likeFeed({
      target_id: resolved.id,
      target_type: resolved.sourceType,
      isLiked: !!resolved.isLiked,
    });
  };

  const handleBookmark = async () => {
    if (!resolved?.id || !resolved?.sourceType) return;
    await toggleBookmark({
      source_id: resolved.id,
      isBookmarked: !!isBookmarked,
    });
    setIsBookmarked(!isBookmarked);
  };

  const handleRespost = async () => {
    await createRepost({
      author_id: resolved?.authorId || "",
      author_type: "user",
      content: content || "",
      links: objectLinks || [],
      tags: labels || [],
      reshare_pid: resolved?.id || "",
    });
  };

  const options = media?.poll?.options;
  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);

  if (!author && !content) return null;

  return (
    <div className={cn("border-t! border-border! bg-card p-4")}>
      <CommentsDialog
        open={commentDialogOpen}
        onOpenChange={setCommentDialogOpen}
        postId={resolved?.id || ""}
      />

      {/* Pinned / Promoted / Repost meta */}
      {pinned && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          📌 Pinned post
        </p>
      )}
      {promoted && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          ✦ Promoted
        </p>
      )}
      {isRetweeted && (
        <p className="text-xs text-muted-foreground flex items-center gap-1 mb-2 ml-13">
          <Repeat2 className="h-3 w-3" /> {author} reposted
        </p>
      )}

      <div className="flex gap-3">
        {/* Avatar */}
        {avatar && (
          <div className="h-10 w-10 rounded-full relative bg-foreground text-background flex items-center justify-center font-semibold text-sm shrink-0 rounded-full overflow-hidden">
            <Image src={avatar} alt="pfp-image" fill className="object-cover" />
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Header row */}
          {(author || username || time) && (
            <div className="flex items-center gap-1 flex-wrap">
              {author && <span className="font-bold text-sm">{author}</span>}
              {verified && <VerifiedBadge type={verifiedType} />}
              {username && (
                <span className="text-muted-foreground text-sm">
                  @{username}
                </span>
              )}
              {time && (
                <span className="text-muted-foreground text-sm">
                  · {formatDate(time, false, true)}
                </span>
              )}
            </div>
          )}

          {/* Reply-to context */}
          {replyTo && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Replying to{" "}
              <span className="hover:text-primary/50">{replyTo}</span>
            </p>
          )}

          {/* Labels */}
          {labels && !isRetweeted && labels.length > 0 && (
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
          )}

          {/* Content */}
          {content && !isRetweeted && (
            <p className="text-sm mt-1 whitespace-pre-wrap">{content}</p>
          )}

          {/* Link Preview — only shown if no other rich media */}
          {!media && content && <PostLinkPreview content={content} />}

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
                  {mediaType === "quote" && media.originalPost && (
                    <QuoteComponent original={media.originalPost} />
                  )}

                  {!isRetweeted && mediaType !== "quote" && (
                    <NestedMedia
                      media={media}
                      mediaType={mediaType}
                      postId={resolved?.id}
                      isVoted={isPoll ? isVoted : false}
                      votedOptionId={isPoll ? voteOptionId : null}
                      options={isPoll ? options : undefined}
                      totalVotes={isPoll ? media.poll?.totalVotes : undefined}
                    />
                  )}
                </>
              )}
            </>
          )}

          {isRetweeted && (
            <RepostComponent resharePid={resolved.resharePid ?? ""} />
          )}
          {(replies || retweets || likes || views || bookmarks) && (
            <div className="flex items-center justify-between mt-3 text-muted-foreground max-w-md">
              {replies !== undefined && (
                <button
                  aria-label="Reply"
                  className="flex items-center gap-1.5 hover:text-primary/50 transition-colors text-xs cursor-pointer"
                  onClick={() => {
                    setCommentDialogOpen(true);
                  }}
                >
                  <MessageCircle className="h-4 w-4" />
                  <NumberFlow
                    willChange
                    plugins={[continuous]}
                    value={Number(replies)}
                    locales="en-US"
                    format={format}
                  />
                  {/* <span>{replies}</span> */}
                </button>
              )}
              {/* {retweets !== undefined && ( */}
              <button
                aria-label="Repost"
                className="flex items-center gap-1.5 hover:text-primary/50 transition-colors text-xs cursor-pointer"
                onClick={handleRespost}
              >
                <Repeat2 className="h-4 w-4 " />
                <span>{retweets || 0}</span>
              </button>
              {/* )} */}
              {likes !== undefined && (
                <button
                  aria-label="Like"
                  disabled={isLikePending}
                  className={cn(
                    "flex items-center gap-1.5 transition-colors text-xs",
                    isLikePending
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:text-red-500 cursor-pointer",
                    resolved?.isLiked ? "text-red-500" : "",
                  )}
                  onClick={handleLike}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      resolved?.isLiked && "fill-current",
                    )}
                  />
                  <NumberFlow
                    willChange
                    plugins={[continuous]}
                    value={Number(likes)}
                    locales="en-US"
                    format={format}
                  />
                  {/* <span>{likes}</span> */}
                </button>
              )}
              {views !== undefined && (
                <button
                  aria-label="Views"
                  className="flex items-center gap-1.5 hover:text-primary/50 transition-colors text-xs cursor-pointer"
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
                  className={
                    "flex items-center gap-1.5 hover:text-primary/50 transition-colors text-xs cursor-pointer"
                  }
                  onClick={handleBookmark}
                  disabled={isBookmarkPending}
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      isBookmarked &&
                        "fill-primary/80! dark:fill-primary! stroke-primary/80! dark:stroke-primary!",
                    )}
                  />
                  {/* <span>{bookmarks}</span> */}
                </button>
              )}
              {bookmarks === undefined && (
                <button
                  aria-label="Bookmark"
                  className="hover:text-primary/50 transition-colors cursor-pointer"
                  onClick={handleBookmark}
                  disabled={isBookmarkPending}
                >
                  <Bookmark className="h-4 w-4" />
                </button>
              )}
              <button
                aria-label="Share"
                className="hover:text-primary/50 transition-colors cursor-pointer"
              >
                <Share className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
