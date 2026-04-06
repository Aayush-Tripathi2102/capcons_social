import { useState } from "react";
import PostHeader from "./PostHeader";
import PostBodyTags from "./PostBodyTags";
import PostBodyContent from "./PostBodyContent";
import { PostLinkPreview } from "@/components/posts/PostLinkPreview";
import PostReplyContext from "./PostReplyContext";
import { RepostComponent } from "@/components/posts/_components/RepostComponent";
import PostBodyMedia from "./PostBodyMedia";
import PostEngagement from "./PostEngagement";
import PostComment from "./PostComment";
import {
  CapconsPostResolvedEngagementConfig,
  CapconsPostResolvedSections,
  CapconsPostSlotClassNames,
  PostData,
} from "../type";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function PostBody({
  sections,
  engagement,
  slotClassNames,
  data,
  disableInteractions = false,
  isRepostContent = false,
  isRedirect = false,
}: {
  sections: CapconsPostResolvedSections;
  engagement: CapconsPostResolvedEngagementConfig;
  slotClassNames?: CapconsPostSlotClassNames;
  data: PostData;
  disableInteractions?: boolean;
  isRepostContent?: boolean;
  isRedirect?: boolean;
}) {
  const router = useRouter();

  const { content, media, labels, replyTo, isRetweeted } = data ?? {};

  const [sensitiveRevealed, setSensitiveRevealed] = useState(false);
  const [commentBox, setCommentBox] = useState(false);

  const handleReply = async () => {
    if (engagement.showCommentsDialog) {
      setCommentBox((current) => !current);
    }
  };

  return (
    <PostHeader
      type={isRepostContent ? "repost" : "post"}
      sections={sections}
      slotClassNames={slotClassNames}
      data={data}
    >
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

      <div
        onClick={(e) => {
          e.stopPropagation();
          if (!isRedirect) return;
          router.push(`/social/post/${data.id}`);
        }}
        className={cn(isRedirect && "cursor-pointer")}
      >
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
      </div>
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
        engagementClassName={slotClassNames?.engagement}
        actionClassName={slotClassNames?.engagementAction}
      />

      {commentBox && (
        <div className="mt-4">
          <PostComment
            data={data}
            className={slotClassNames?.comment}
            inputClassName={slotClassNames?.commentInput}
            buttonClassName={slotClassNames?.commentButton}
          />
        </div>
      )}
    </PostHeader>
  );
}
