import { cn } from '@/lib/utils';
import { Bookmark, Heart, MessageCircle, Repeat2, Share } from 'lucide-react';
import React, { useState } from 'react'
import { MetricValue } from './MetricValue';
import { PostData } from '../type';

export default function PostEngagement({
    showReplyButton,
    showRepostButton,
    showLikeButton,
    showViewsButton,
    showBookmarkButton,
    showShareButton,
    shouldRenderEngagement,
    engagementClassName,
    baseActionClassName,
    disableInteractions,
    showCounts,
    showRetweetCount,
    data,
    showBookmarkCount,
}:{
    showReplyButton: boolean;
    showRepostButton: boolean;
    showLikeButton: boolean;
    showViewsButton: boolean;
    showBookmarkButton: boolean;
    showShareButton: boolean;
    shouldRenderEngagement: boolean;
    engagementClassName?: string;
    baseActionClassName?: string;
    disableInteractions?: boolean;
    showCounts?: boolean;
    showRetweetCount?: boolean;
    data: PostData;
    showBookmarkCount?: boolean;

}) {
      const [isLiked, setIsLiked] = useState(data?.isLiked ?? false);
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
  } = data ?? {};
  return (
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
        //   onClick={disableInteractions ? undefined : handleReply}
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
        //   className={cn(
        //     baseActionClassName,
        //     isRepostPending
        //       ? "cursor-not-allowed opacity-50"
        //       : "hover:text-primary/50",
        //   )}
        //   onClick={disableInteractions ? undefined : handleRepost}
        //   disabled={disableInteractions || isRepostPending}
        >
          <Repeat2 className="h-4 w-4" />
          {showCounts && showRetweetCount && <MetricValue value={retweets} />}
        </button>
      )}

      {showLikeButton && (
        <button
          aria-label="Like"
          type="button"
        //   disabled={disableInteractions || isLikePending}
        //   className={cn(
        //     baseActionClassName,
        //     isLikePending
        //       ? "cursor-not-allowed opacity-50"
        //       : "hover:text-red-500",
        //     isLiked && "text-red-500",
        //   )}
        //   onClick={disableInteractions ? undefined : handleLike}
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
        //   onClick={disableInteractions ? undefined : handleBookmark}
        //   disabled={disableInteractions || isBookmarkPending}
        >
          <Bookmark
            className={cn(
              "h-4 w-4",
            //   isBookmarked &&
            //     "fill-primary/80! stroke-primary/80! dark:fill-primary! dark:stroke-primary!",
            )}
          />
          {showCounts && showBookmarkCount && <MetricValue value={bookmarks} />}
        </button>
      )}

      {showShareButton && (
        <button
          aria-label="Share"
          type="button"
          className={cn(baseActionClassName, "hover:text-primary/50")}
        //   onClick={disableInteractions || !onShare ? undefined : handleShare}
          disabled={disableInteractions}
        >
          <Share className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
