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

export type CapconsPostSlot =
  | "meta"
  | "avatar"
  | "body"
  | "header"
  | "repostHeader"
  | "replyContext"
  | "labels"
  | "label"
  | "content"
  | "media"
  | "engagement"
  | "engagementAction"
  | "comment"
  | "commentInput"
  | "commentButton";

export type CapconsPostResolvedSections = Record<CapconsPostSection, boolean>;

export type CapconsPostResolvedEngagementActions = Record<
  CapconsPostEngagementAction,
  boolean
>;

export type CapconsPostSlotClassNames = Partial<
  Record<CapconsPostSlot, string>
>;

export interface CapconsPostResolvedEngagementConfig {
  shouldRender: boolean;
  showCounts: boolean;
  showRetweetCount: boolean;
  showBookmarkCount: boolean;
  showCommentsDialog: boolean;
  actions: CapconsPostResolvedEngagementActions;
}

export interface CapconsPostInteractionCallbacks {
  onReply?: (post: PostData) => MaybePromise;
  onRepost?: (post: PostData) => MaybePromise;
  onLike?: (post: PostData) => MaybePromise;
  onBookmark?: (post: PostData) => MaybePromise;
  onShare?: (post: PostData) => MaybePromise;
}

export interface CapconsPostProps extends CapconsPostInteractionCallbacks {
  data?: PostData;
  className?: string;
  bodyClassName?: string;
  headerClassName?: string;
  contentClassName?: string;
  engagementClassName?: string;
  slotClassNames?: CapconsPostSlotClassNames;
  showEngagementBar?: boolean;
  showCounts?: boolean;
  showRetweetCount?: boolean;
  showBookmarkCount?: boolean;
  showCommentsDialog?: boolean;
  disableInteractions?: boolean;
  sections?: Partial<Record<CapconsPostSection, boolean>>;
  engagementButtons?: Partial<Record<CapconsPostEngagementAction, boolean>>;
  isRepostContent?: boolean;
}
