import { useState } from "react";
import { cn } from "@/lib/utils";
import PostAuthorAvtar from "./PostAuthorAvtar";
import PostBodyHeader from "./PostBodyHeader";
import PostBodyTags from "./PostBodyTags";
import PostBodyContent from "./PostBodyContent";
import { PostLinkPreview } from "@/components/posts/PostLinkPreview";
import PostReplyContext from "./PostReplyContext";
import { RepostComponent } from "@/components/posts/_components/RepostComponent";
import PostBodyMedia from "./PostBodyMedia";
import PostEngagement from "./PostEngagement";
import PostComment from "./PostComment";
import {
  CapconsPostInteractionCallbacks,
  CapconsPostResolvedEngagementConfig,
  CapconsPostResolvedSections,
  CapconsPostSlotClassNames,
  PostData,
} from "../type";

export default function PostBody({
  sections,
  engagement,
  slotClassNames,
  data,
  disableInteractions = false,
  isRepostContent = false,
  onReply,
  onRepost,
  onLike,
  onBookmark,
  onShare,
}: {
  sections: CapconsPostResolvedSections;
  engagement: CapconsPostResolvedEngagementConfig;
  slotClassNames?: CapconsPostSlotClassNames;
  data: PostData;
  disableInteractions?: boolean;
  isRepostContent?: boolean;
} & CapconsPostInteractionCallbacks) {
  const {
    author,
    username,
    avatar,
    content,
    time,
    verified,
    verifiedType = "blue",
    media,
    labels,
    replyTo,
    isRetweeted,
  } = data ?? {};

  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);
  const [commentBox, setCommentBox] = useState(false);

  const handleReply = async (post: PostData) => {
    if (onReply) {
      await onReply(post);
      return;
    }

    if (engagement.showCommentsDialog) {
      setCommentBox((current) => !current);
    }
  };

  return (
    <div className="flex gap-3">
      {!isRepostContent && sections.avatar && (
        <PostAuthorAvtar
          avatar={avatar || ""}
          className={slotClassNames?.avatar}
        />
      )}

      <div className={cn("min-w-0 flex-1", slotClassNames?.body)}>
        {sections.header && !isRepostContent && (author || username || time) && (
          <PostBodyHeader
            author={author || ""}
            username={username || ""}
            time={time || ""}
            verified={verified || false}
            verifiedType={verifiedType || "blue"}
            headerClassName={slotClassNames?.header}
          />
        )}

        {sections.header && isRepostContent && (author || username || time) && (
          <div
            className={cn(
              "mb-2 flex items-center gap-2",
              slotClassNames?.repostHeader,
            )}
          >
            {sections.avatar && (
              <PostAuthorAvtar
                avatar={avatar || ""}
                className={slotClassNames?.avatar}
              />
            )}
            <PostBodyHeader
              author={author || ""}
              username={username || ""}
              time={time || ""}
              verified={verified || false}
              verifiedType={verifiedType || "blue"}
              headerClassName={slotClassNames?.header}
            />
          </div>
        )}

        {sections.replyContext && replyTo && (
          <PostReplyContext
            replyTo={replyTo || ""}
            className={slotClassNames?.replyContext}
          />
        )}

        {sections.labels && labels && !isRetweeted && labels.length > 0 && (
          <PostBodyTags
            labels={labels || []}
            className={slotClassNames?.labels}
            labelClassName={slotClassNames?.label}
          />
        )}

        {sections.content && content && !isRetweeted && (
          <PostBodyContent
            content={content || ""}
            contentClassName={slotClassNames?.content}
          />
        )}

        {sections.linkPreview && !media && content && (
          <PostLinkPreview content={content || ""} />
        )}

        {sections.media && media && (
          <div className={slotClassNames?.media}>
            <PostBodyMedia
              data={data}
              sensitiveRevealed={sensitiveRevealed}
              setSensitiveRevealed={setSensitiveRevealed}
              disableInteractions={disableInteractions}
              sensitiveClassName={slotClassNames?.media}
            />
          </div>
        )}

        {sections.repost && isRetweeted && (
          <RepostComponent
            isRepostContent={true}
            resharePid={data?.resharePid ?? ""}
          />
        )}

        <PostEngagement
          data={data || {}}
          shouldRenderEngagement={engagement.shouldRender}
          showCounts={engagement.showCounts}
          showRetweetCount={engagement.showRetweetCount}
          showBookmarkCount={engagement.showBookmarkCount}
          disableInteractions={disableInteractions}
          showReplyButton={engagement.actions.reply}
          showRepostButton={engagement.actions.repost}
          showLikeButton={engagement.actions.like}
          showViewsButton={engagement.actions.views}
          showBookmarkButton={engagement.actions.bookmark}
          showShareButton={engagement.actions.share}
          onReply={handleReply}
          onRepost={onRepost}
          onLike={onLike}
          onBookmark={onBookmark}
          onShare={onShare}
          engagementClassName={slotClassNames?.engagement}
          actionClassName={slotClassNames?.engagementAction}
        />

        {commentBox && (
          <div className="mt-4">
            <PostComment
              className={slotClassNames?.comment}
              inputClassName={slotClassNames?.commentInput}
              buttonClassName={slotClassNames?.commentButton}
            />
          </div>
        )}
      </div>
    </div>
  );
}
