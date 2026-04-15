"use client";
import { cn } from "@/lib/utils";
import {
  CapconsPostEngagementAction,
  CapconsPostProps,
  CapconsPostResolvedEngagementActions,
  CapconsPostResolvedSections,
  CapconsPostSection,
} from "./type";
import PostMeta from "./components/PostMeta";
import PostBody from "./components/PostBody";
import { useRouter } from "next/navigation";

export default function CapconsPost({
  data,
  className,
  bodyClassName,
  headerClassName,
  contentClassName,
  engagementClassName,
  slotClassNames,
  showEngagementBar = true,
  showCounts = true,
  showRetweetCount = true,
  showBookmarkCount = false,
  showCommentsDialog = true,
  disableInteractions = false,
  sections,
  engagementButtons,
  isRepostContent = false,
  isRedirectToPost = true,
  redirectPostId,
}: CapconsPostProps) {
  const resolvedData = (data ?? {}) as NonNullable<CapconsPostProps["data"]>;
  const router = useRouter();

  const {
    author,
    likes,
    retweets,
    replies,
    views,
    pinned,
    promoted,
    bookmarks,
    isRetweeted,
  } = resolvedData;
  const hasEngagementData = [replies, retweets, likes, views, bookmarks].some(
    (value) => value !== undefined,
  );

  const isSectionVisible = (section: CapconsPostSection, fallback = true) =>
    sections?.[section] ?? fallback;

  const isActionVisible = (
    action: CapconsPostEngagementAction,
    fallback: boolean,
  ) => engagementButtons?.[action] ?? fallback;

  const resolvedSections: CapconsPostResolvedSections = {
    meta: isSectionVisible("meta", true),
    avatar: isSectionVisible("avatar", true),
    header: isSectionVisible("header", true),
    replyContext: isSectionVisible("replyContext", true),
    labels: isSectionVisible("labels", true),
    content: isSectionVisible("content", true),
    linkPreview: isSectionVisible("linkPreview", true),
    media: isSectionVisible("media", true),
    repost: isSectionVisible("repost", true),
  };

  const resolvedActions: CapconsPostResolvedEngagementActions = {
    reply: isActionVisible("reply", replies !== undefined),
    repost: isActionVisible("repost", retweets !== undefined),
    like: isActionVisible("like", likes !== undefined),
    views: isActionVisible("views", views !== undefined),
    bookmark: isActionVisible(
      "bookmark",
      hasEngagementData || bookmarks !== undefined,
    ),
    share: isActionVisible("share", hasEngagementData),
  };

  const shouldRenderEngagement =
    showEngagementBar && Object.values(resolvedActions).some(Boolean);

  const resolvedSlotClassNames = {
    ...slotClassNames,
    body: cn(slotClassNames?.body, bodyClassName),
    header: cn(slotClassNames?.header, headerClassName),
    content: cn(slotClassNames?.content, contentClassName),
    engagement: cn(
      slotClassNames?.engagement,
      "text-xs! sm:text-sm!",
      engagementClassName,
    ),
  };

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        const targetId = redirectPostId ?? resolvedData?.id;
        if (isRedirectToPost && targetId) {
          router.push(`/social/post/${targetId}`, { scroll: true });
        }
      }}
      className={cn(
        "border-t! border-border! bg-card w-full! p-4 cursor-pointer",
        className,
      )}
    >
      <PostMeta
        pinned={pinned}
        promoted={promoted}
        isRetweeted={isRetweeted}
        author={author || ""}
        showMeta={resolvedSections.meta}
        className={resolvedSlotClassNames.meta}
      />
      <PostBody
        isRepostContent={isRepostContent}
        sections={resolvedSections}
        engagement={{
          shouldRender: shouldRenderEngagement,
          showCounts,
          showRetweetCount,
          showBookmarkCount,
          showCommentsDialog,
          actions: resolvedActions,
        }}
        slotClassNames={resolvedSlotClassNames}
        data={resolvedData}
        disableInteractions={disableInteractions}
      />
    </div>
  );
}
