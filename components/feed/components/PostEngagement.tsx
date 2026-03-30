import { cn } from "@/lib/utils";
import { Bookmark, Heart, MessageCircle, Repeat2, Share } from "lucide-react";
import { useState } from "react";
import { MetricValue } from "./MetricValue";
import {
  CapconsPostInteractionCallbacks,
  PostData,
} from "../type";
import { useCreatePost, useToggleBookmark, useToggleLike } from "@/hooks/api";

export default function PostEngagement({
  showReplyButton,
  showRepostButton,
  showLikeButton,
  showViewsButton,
  showBookmarkButton,
  showShareButton,
  shouldRenderEngagement,
  engagementClassName,
  actionClassName,
  disableInteractions,
  showCounts,
  showRetweetCount,
  data,
  showBookmarkCount,
  onReply,
  onRepost,
  onLike,
  onBookmark,
  onShare,
}: {
  showReplyButton: boolean;
  showRepostButton: boolean;
  showLikeButton: boolean;
  showViewsButton: boolean;
  showBookmarkButton: boolean;
  showShareButton: boolean;
  shouldRenderEngagement: boolean;
  engagementClassName?: string;
  actionClassName?: string;
  disableInteractions?: boolean;
  showCounts?: boolean;
  showRetweetCount?: boolean;
  data: PostData;
  showBookmarkCount?: boolean;
} & CapconsPostInteractionCallbacks) {
  const { mutateAsync: likeFeed, isPending: isLikePending } = useToggleLike();
  const { mutateAsync: toggleBookmark, isPending: isBookmarkPending } =
    useToggleBookmark();
  const { mutateAsync: createRepost, isPending: isRepostPending } =
    useCreatePost();
  const [isLiked, setIsLiked] = useState(data?.isLiked ?? false);
  const [isBookmarked, setIsBookmarked] = useState(data?.isBookmarked ?? false);

  const replies = data?.replies;
  const retweets = data?.retweets;
  const likes = data?.likes;
  const views = data?.views;
  const bookmarks = data?.bookmarks;
  const content = data?.content;
  const objectLinks = data?.object_links;
  const labels = data?.labels;

  if (!shouldRenderEngagement) return null;

  const handleReply = async () => {
    if (!data || !onReply) return;
    await onReply(data);
  };

  const handleLike = async () => {
    if (!data) return;
    if (onLike) {
      await onLike(data);
      return;
    }
    if (!data.id || !data.sourceType) return;

    await likeFeed({
      target_id: data.id,
      target_type: data.sourceType,
      isLiked: !!isLiked,
    });
    setIsLiked((current) => !current);
  };

  const handleBookmark = async () => {
    if (!data) return;
    if (onBookmark) {
      await onBookmark(data);
      return;
    }
    if (!data.id || !data.sourceType) return;

    await toggleBookmark({
      source_id: data.id,
      isBookmarked,
    });
    setIsBookmarked((current) => !current);
  };

  const handleRepost = async () => {
    if (!data) return;
    if (onRepost) {
      await onRepost(data);
      return;
    }

    await createRepost({
      author_id: data.authorId || "",
      author_type: "user",
      content: content || "",
      links: objectLinks || [],
      tags: labels || [],
      reshare_pid: data.id || "",
    });
  };

  const handleShare = async () => {
    if (!data || !onShare) return;
    await onShare(data);
  };

  const actions = [
    {
      key: "reply",
      visible: showReplyButton,
      label: "Reply",
      onClick: handleReply,
      disabled: disableInteractions,
      className: "hover:text-primary/50",
      icon: <MessageCircle className="h-4 w-4" />,
      count: showCounts ? replies : undefined,
    },
    {
      key: "repost",
      visible: showRepostButton,
      label: "Repost",
      onClick: handleRepost,
      disabled: disableInteractions || isRepostPending,
      className: isRepostPending
        ? "cursor-not-allowed opacity-50"
        : "hover:text-primary/50",
      icon: <Repeat2 className="h-4 w-4" />,
      count: showCounts && showRetweetCount ? retweets : undefined,
    },
    {
      key: "like",
      visible: showLikeButton,
      label: "Like",
      onClick: handleLike,
      disabled: disableInteractions || isLikePending,
      className: cn(
        isLikePending ? "cursor-not-allowed opacity-50" : "hover:text-red-500",
        isLiked && "text-red-500",
      ),
      icon: <Heart className={cn("h-4 w-4", isLiked && "fill-current")} />,
      count: showCounts ? likes : undefined,
    },
    {
      key: "views",
      visible: showViewsButton,
      label: "Views",
      onClick: undefined,
      disabled: false,
      className: "hover:text-primary/50",
      icon: (
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M3 12h4l3 8 4-16 3 8h4" />
        </svg>
      ),
      count: showCounts ? views : undefined,
    },
    {
      key: "bookmark",
      visible: showBookmarkButton,
      label: "Bookmark",
      onClick: handleBookmark,
      disabled: disableInteractions || isBookmarkPending,
      className: cn(
        isBookmarkPending
          ? "cursor-not-allowed opacity-50"
          : "hover:text-primary/50",
      ),
      icon: (
        <Bookmark
          className={cn(
            "h-4 w-4",
            isBookmarked &&
              "fill-primary/80! stroke-primary/80! dark:fill-primary! dark:stroke-primary!",
          )}
        />
      ),
      count: showCounts && showBookmarkCount ? bookmarks : undefined,
    },
    {
      key: "share",
      visible: showShareButton,
      label: "Share",
      onClick: handleShare,
      disabled: disableInteractions,
      className: "hover:text-primary/50",
      icon: <Share className="h-4 w-4" />,
      count: undefined,
    },
  ];

  return (
    <div
      className={cn(
        "mt-3 flex items-center justify-between text-muted-foreground text-sm",
        shouldRenderEngagement ? "max-w-md" : "",
        engagementClassName,
      )}
    >
      {actions.map((action) => {
        if (!action.visible) return null;

        return (
          <button
            key={action.key}
            aria-label={action.label}
            type="button"
            className={cn(
              "flex gap-2 items-center cursor-pointer",
              actionClassName,
              action.className,
            )}
            onClick={action.onClick}
            disabled={action.disabled}
          >
            {action.icon}
            <MetricValue value={action.count} />
          </button>
        );
      })}
    </div>
  );
}
