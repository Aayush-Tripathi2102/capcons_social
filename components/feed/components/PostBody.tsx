import React, { useState } from "react";
import { VerificationBadge } from "./VerificationBadge";
import PostAuthorAvtar from "./PostAuthorAvtar";
import { cn } from "@/lib/utils";
import PostBodyHeader from "./PostBodyHeader";
import PostBodyTags from "./PostBodyTags";
import PostBodyContent from "./PostBodyContent";
import { PostLinkPreview } from "@/components/posts/PostLinkPreview";
import { PostData } from "../type";
import PostReplyContext from "./PostReplyContext";
import { RepostComponent } from "@/components/posts/_components/RepostComponent";
import PostBodyMedia from "./PostBodyMedia";
import PostEngagement from "./PostEngagement";
import PostComment from "./PostComment";

export default function PostBody({
  showHeader,
  showReplyContext,
  showLabels,
  showContent,
  showLinkPreview,
  showMedia,
  showRepost,
  bodyClassName,
  data,
  disableInteractions = false,
  shouldRenderEngagement = true,
  isRepostContent = false,
}: {
  showHeader: boolean;
  showReplyContext: boolean;
  showLabels: boolean;
  showContent: boolean;
  showLinkPreview: boolean;
  showMedia: boolean;
  showRepost: boolean;
  data: PostData;
  bodyClassName?: string;
  disableInteractions?: boolean;
  shouldRenderEngagement?: boolean;
  isRepostContent?: boolean;
}) {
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
  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);
  const [commentBox, setCommentBox] = useState(false);

  return (
    <div className="flex gap-3">
      {!isRepostContent && <PostAuthorAvtar avatar={avatar || ""} />}

      <div className={cn("min-w-0 flex-1", bodyClassName)}>
        {showHeader && !isRepostContent && (author || username || time) && (
          <PostBodyHeader
            author={author || ""}
            username={username || ""}
            time={time || ""}
            verified={verified || false}
            verifiedType={verifiedType || "blue"}
          />
        )}
        {showHeader && isRepostContent && (
          <div className="flex items-center gap-2 mb-2">
            <PostAuthorAvtar avatar={avatar || ""} />
            <PostBodyHeader
              author={author || ""}
              username={username || ""}
              time={time || ""}
              verified={verified || false}
              verifiedType={verifiedType || "blue"}
            />
          </div>
        )}

        {showReplyContext && replyTo && (
          <PostReplyContext replyTo={replyTo || ""} />
        )}

        {showLabels && labels && !isRetweeted && labels.length > 0 && (
          <PostBodyTags labels={labels || []} />
        )}

        {showContent && content && !isRetweeted && (
          <PostBodyContent content={content || ""} />
        )}

        {showLinkPreview && !media && content && (
          <PostLinkPreview content={content || ""} />
        )}

        {showMedia && media && (
          <PostBodyMedia
            data={data}
            sensitiveRevealed={sensitiveRevealed}
            setSensitiveRevealed={setSensitiveRevealed}
            disableInteractions={disableInteractions || true}
          />
        )}

        {showRepost && isRetweeted && (
          <RepostComponent
            isRepostContent={true}
            resharePid={data?.resharePid ?? ""}
          />
        )}

        {shouldRenderEngagement && (
          <PostEngagement
            data={data || {}}
            showCounts={true}
            showRetweetCount={true}
            showBookmarkCount={true}
            disableInteractions={disableInteractions}
            showReplyButton={true}
            showRepostButton={true}
            showLikeButton={true}
            showViewsButton={true}
            showBookmarkButton={true}
            showShareButton={true}
            onReply={() => setCommentBox(!commentBox)}
            shouldRenderEngagement={true}
            baseActionClassName="flex gap-2 items-center cursor-pointer"
          />
        )}
      {commentBox && (
        <div className="mt-4">
          <PostComment />
        </div>
      )}
      </div>

    </div>
  );
}
