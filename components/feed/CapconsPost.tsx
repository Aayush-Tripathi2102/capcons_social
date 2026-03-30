import React, { useState } from "react";
import {
  CapconsPostEngagementAction,
  CapconsPostProps,
  CapconsPostSection,
} from "./type";
import { useCreatePost, useToggleBookmark, useToggleLike } from "@/hooks/api";
import { cn } from "@/lib/utils";
import PostMeta from "./components/PostMeta";
import PostBody from "./components/PostBody";
import PostEngagement from "./components/PostEngagement";

export default function CapconsPost({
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
  isRepostContent = false,
}: CapconsPostProps) {
  const resolvedData = data;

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
  } = resolvedData ?? {};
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

  return (
    <div
      className={cn("border-t! border-border! bg-card w-full! p-4", className)}
    >
      {/* Post Meta */}
      {pinned && <PostMeta pinned={pinned} author={author || ""} />}
      {promoted && <PostMeta promoted={promoted} author={author || ""} />}
      {isRetweeted && (
        <PostMeta isRetweeted={isRetweeted} author={author || ""} />
      )}

      {/* Post Body */}
      <PostBody
        isRepostContent={isRepostContent}
        showReplyContext={showReplyContext}
        showLabels={showLabels}
        showContent={showContent}
        showLinkPreview={showLinkPreview}
        showMedia={showMedia}
        showRepost={showRepost}
        data={resolvedData || {}}
        showHeader={showHeader}
        shouldRenderEngagement={shouldRenderEngagement}
      />
    </div>
  );
}
