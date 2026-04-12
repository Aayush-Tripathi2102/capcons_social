import { type PostProps } from "@/components/posts/_components/type";

export type PostData = PostProps["data"];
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

export interface CapconsPostProps {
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
  isRedirectToPost?: boolean;
  redirectPostId?: string;
}
