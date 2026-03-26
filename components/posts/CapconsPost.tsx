"use client";

import { cn, formatDate } from "@/lib/utils";
import {
  AlertCircle,
  Bookmark,
  Heart,
  MessageCircle,
  Repeat2,
  Share,
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import NumberFlow, { continuous, type Format } from "@number-flow/react";
import { useCreatePost, useToggleBookmark, useToggleLike } from "@/hooks/api";
import { QuoteComponent } from "./_components/QuoteComponent";
import { RepostComponent } from "./_components/RepostComponent";
import { NestedMedia } from "./_components/NestedComponent";
import { type XPostProps } from "./_components/type";
import { PostLinkPreview } from "./PostLinkPreview";
import CommentsDialog from "./CommentsDialog";
import { EnhancedImage } from "../ehnanceImage";
import { demoXPost } from "@/lib/demo";

type PostData = XPostProps["data"];
type MaybePromise = void | Promise<void>;

export type CapconsPostSection =
  | "meta"
  | "avatar"
  | "header"
  | "replyContext"
  | "labels"
  | "content"
  | "linkPreview"
  | "media"
  | "repost";

export type CapconsPostEngagementAction =
  | "reply"
  | "repost"
  | "like"
  | "views"
  | "bookmark"
  | "share";

export interface CapconsPostProps {
  data?: PostData;
  className?: string;
  bodyClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
  engagementClassName?: string;
  showEngagementBar?: boolean;
  showCounts?: boolean;
  showRetweetCount?: boolean;
  showBookmarkCount?: boolean;
  showCommentsDialog?: boolean;
  disableInteractions?: boolean;
  sections?: Partial<Record<CapconsPostSection, boolean>>;
  engagementButtons?: Partial<Record<CapconsPostEngagementAction, boolean>>;
  onReply?: (post: PostData) => MaybePromise;
  onRepost?: (post: PostData) => MaybePromise;
  onLike?: (post: PostData) => MaybePromise;
  onBookmark?: (post: PostData) => MaybePromise;
  onShare?: (post: PostData) => MaybePromise;
}

const format: Format = {
  notation: "compact",
  compactDisplay: "short",
  roundingMode: "trunc",
};

function MetricValue({ value }: { value?: string }) {
  if (value === undefined) return null;

  const numericValue = Number(value);
  if (!Number.isFinite(numericValue)) {
    return <span>{value}</span>;
  }

  return (
    <NumberFlow
      willChange
      plugins={[continuous]}
      value={numericValue}
      locales="en-US"
      format={format}
    />
  );
}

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

export function CapconsPost({
  data,
  className,
  bodyClassName,
  headerClassName,
  contentClassName,
  engagementClassName,
  showEngagementBar = true,
  showCounts = true,
  showRetweetCount = true,
  showBookmarkCount = false,
  showCommentsDialog = true,
  disableInteractions = false,
  sections,
  engagementButtons,
  onReply,
  onRepost,
  onLike,
  onBookmark,
  onShare,
}: CapconsPostProps) {
  const resolved = data ?? (demoXPost as PostData);
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(resolved?.isLiked ?? false);
  const [isBookmarked, setIsBookmarked] = useState(
    resolved?.isBookmarked ?? false,
  );
  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);
  const { mutateAsync: likeFeed, isPending: isLikePending } = useToggleLike();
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

  const options = media?.poll?.options;
  const hasEngagementData = [replies, retweets, likes, views, bookmarks].some(
    (value) => value !== undefined,
  );

  const isSectionVisible = (section: CapconsPostSection, fallback = true) =>
    sections?.[section] ?? fallback;

  const isActionVisible = (
    action: CapconsPostEngagementAction,
    fallback: boolean,
  ) => engagementButtons?.[action] ?? fallback;

  const showMeta = isSectionVisible("meta", true);
  const showAvatar = isSectionVisible("avatar", true);
  const showHeader = isSectionVisible("header", true);
  const showReplyContext = isSectionVisible("replyContext", true);
  const showLabels = isSectionVisible("labels", true);
  const showContent = isSectionVisible("content", true);
  const showLinkPreview = isSectionVisible("linkPreview", true);
  const showMedia = isSectionVisible("media", true);
  const showRepost = isSectionVisible("repost", true);

  const showReplyButton = isActionVisible("reply", replies !== undefined);
  const showRepostButton = isActionVisible("repost", retweets !== undefined);
  const showLikeButton = isActionVisible("like", likes !== undefined);
  const showViewsButton = isActionVisible("views", views !== undefined);
  const showBookmarkButton = isActionVisible(
    "bookmark",
    hasEngagementData || bookmarks !== undefined,
  );
  const showShareButton = isActionVisible("share", hasEngagementData);

  const shouldRenderEngagement =
    showEngagementBar &&
    [
      showReplyButton,
      showRepostButton,
      showLikeButton,
      showViewsButton,
      showBookmarkButton,
      showShareButton,
    ].some(Boolean);

  const baseActionClassName = cn(
    "flex items-center gap-1.5 transition-colors text-xs",
    disableInteractions ? "cursor-default opacity-70" : "cursor-pointer",
  );

  const handleReply = async () => {
    if (!resolved) return;
    if (onReply) {
      await onReply(resolved);
      return;
    }
    if (showCommentsDialog) {
      setCommentDialogOpen(true);
    }
  };

  const handleLike = async () => {
    if (!resolved) return;
    if (onLike) {
      await onLike(resolved);
      return;
    }
    if (!resolved.id || !resolved.sourceType) return;

    await likeFeed({
      target_id: resolved.id,
      target_type: resolved.sourceType,
      isLiked: !!isLiked,
    });
    setIsLiked((current) => !current);
  };

  const handleBookmark = async () => {
    if (!resolved) return;
    if (onBookmark) {
      await onBookmark(resolved);
      return;
    }
    if (!resolved.id || !resolved.sourceType) return;

    await toggleBookmark({
      source_id: resolved.id,
      isBookmarked,
    });
    setIsBookmarked((current) => !current);
  };

  const handleRepost = async () => {
    if (!resolved) return;
    if (onRepost) {
      await onRepost(resolved);
      return;
    }

    await createRepost({
      author_id: resolved.authorId || "",
      author_type: "user",
      content: content || "",
      links: objectLinks || [],
      tags: labels || [],
      reshare_pid: resolved.id || "",
    });
  };

  const handleShare = async () => {
    if (!resolved || !onShare) return;
    await onShare(resolved);
  };

  if (!author && !content) return null;

  return (
    <div className={cn("border-t! border-border! bg-card p-4", className)}>
      {showCommentsDialog && (
        <CommentsDialog
          open={commentDialogOpen}
          onOpenChange={setCommentDialogOpen}
          postId={resolved?.id || ""}
        />
      )}

      {showMeta && pinned && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          📌 Pinned post
        </p>
      )}
      {showMeta && promoted && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          ✦ Promoted
        </p>
      )}
      {showMeta && isRetweeted && (
        <p className="mb-2 ml-13 flex items-center gap-1 text-xs text-muted-foreground">
          <Repeat2 className="h-3 w-3" /> {author} reposted
        </p>
      )}

      <div className="flex gap-3">
        {showAvatar && (
          <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-sm font-semibold text-background">
            <EnhancedImage
              src={avatar?.trim() || ""}
              alt="pfp-image"
              fill
              className="object-cover"
            />
          </div>
        )}

        <div className={cn("min-w-0 flex-1", bodyClassName)}>
          {showHeader && (author || username || time) && (
            <div
              className={cn(
                "flex flex-wrap items-center gap-1",
                headerClassName,
              )}
            >
              {author && (
                <span className="text-sm font-bold truncate">{author}</span>
              )}
              {verified && <VerifiedBadge type={verifiedType} />}
              {username && (
                <span className="text-xs sm:text-sm text-muted-foreground truncate">
                  @{username}
                </span>
              )}
              {time && (
                <span className="text-xs sm:text-sm text-muted-foreground shrink-0">
                  · {formatDate(time, false, true)}
                </span>
              )}
            </div>
          )}

          {showReplyContext && replyTo && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              Replying to{" "}
              <span className="hover:text-primary/50">{replyTo}</span>
            </p>
          )}

          {showLabels && labels && !isRetweeted && labels.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-2">
              {labels.map((label, idx) => (
                <span
                  key={`${label}-${idx}`}
                  className=" text-xs text-primary cursor-pointer"
                >
                  {label}
                </span>
              ))}
            </div>
          )}

          {showContent && content && !isRetweeted && (
            <p
              className={cn(
                "mt-1 text-xs sm:text-sm wrap-break-word",
                contentClassName,
              )}
            >
              {content}
            </p>
          )}

          {showLinkPreview && !media && content && (
            <PostLinkPreview content={content} />
          )}

          {showMedia && media && (
            <>
              {sensitive && !sensitiveRevealed ? (
                <div
                  className={cn(
                    "mt-3 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-muted/40 py-10",
                    disableInteractions && "cursor-default",
                  )}
                  onClick={
                    disableInteractions
                      ? undefined
                      : () => setSensitiveRevealed(true)
                  }
                >
                  <AlertCircle className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-muted-foreground">
                    Sensitive content - tap to reveal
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

          {showRepost && isRetweeted && (
            <RepostComponent resharePid={resolved.resharePid ?? ""} />
          )}

          {shouldRenderEngagement && (
            <div
              className={cn(
                "mt-3 flex items-center justify-between text-muted-foreground",
                shouldRenderEngagement ? "max-w-md" : "",
                engagementClassName,
              )}
            >
              {showReplyButton && (
                <button
                  aria-label="Reply"
                  type="button"
                  className={cn(baseActionClassName, "hover:text-primary/50")}
                  onClick={disableInteractions ? undefined : handleReply}
                  disabled={disableInteractions}
                >
                  <MessageCircle className="h-4 w-4" />
                  {showCounts && <MetricValue value={replies} />}
                </button>
              )}

              {showRepostButton && (
                <button
                  aria-label="Repost"
                  type="button"
                  className={cn(
                    baseActionClassName,
                    isRepostPending
                      ? "cursor-not-allowed opacity-50"
                      : "hover:text-primary/50",
                  )}
                  onClick={disableInteractions ? undefined : handleRepost}
                  disabled={disableInteractions || isRepostPending}
                >
                  <Repeat2 className="h-4 w-4" />
                  {showCounts && showRetweetCount && (
                    <MetricValue value={retweets} />
                  )}
                </button>
              )}

              {showLikeButton && (
                <button
                  aria-label="Like"
                  type="button"
                  disabled={disableInteractions || isLikePending}
                  className={cn(
                    baseActionClassName,
                    isLikePending
                      ? "cursor-not-allowed opacity-50"
                      : "hover:text-red-500",
                    isLiked && "text-red-500",
                  )}
                  onClick={disableInteractions ? undefined : handleLike}
                >
                  <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />
                  {showCounts && <MetricValue value={likes} />}
                </button>
              )}

              {showViewsButton && (
                <button
                  aria-label="Views"
                  type="button"
                  className={cn(baseActionClassName, "hover:text-primary/50")}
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
                  {showCounts && <MetricValue value={views} />}
                </button>
              )}

              {showBookmarkButton && (
                <button
                  aria-label="Bookmark"
                  type="button"
                  className={cn(baseActionClassName, "hover:text-primary/50")}
                  onClick={disableInteractions ? undefined : handleBookmark}
                  disabled={disableInteractions || isBookmarkPending}
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      isBookmarked &&
                        "fill-primary/80! stroke-primary/80! dark:fill-primary! dark:stroke-primary!",
                    )}
                  />
                  {showCounts && showBookmarkCount && (
                    <MetricValue value={bookmarks} />
                  )}
                </button>
              )}

              {showShareButton && (
                <button
                  aria-label="Share"
                  type="button"
                  className={cn(baseActionClassName, "hover:text-primary/50")}
                  onClick={
                    disableInteractions || !onShare ? undefined : handleShare
                  }
                  disabled={disableInteractions}
                >
                  <Share className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function XPost(props: CapconsPostProps) {
  return <CapconsPost {...props} />;
}
