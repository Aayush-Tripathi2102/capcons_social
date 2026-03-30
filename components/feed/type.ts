import { type XPostProps } from "@/components/posts/_components/type";

export type PostData = XPostProps["data"];
export type MaybePromise = void | Promise<void>;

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
  isRepostContent?: boolean;
}
