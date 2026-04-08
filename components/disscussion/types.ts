"use client";

import type React from "react";

export type VoteType = "up" | "down" | null;

export interface CommentAuthor {
  id: string;
  name: string;
  slug: string;
  avatar?: string;
  flair?: string;
  isOP?: boolean;
  isMod?: boolean;
  isPremium?: boolean;
}

export interface CommentAward {
  id: string;
  name: string;
  icon?: string;
  count?: number;
}

export interface Comment {
  id: string;
  parentId?: string | null;
  author: CommentAuthor;
  body: string;
  score: number;
  userVote?: VoteType;
  createdAt: string | Date;
  awards?: CommentAward[];
  replies?: Comment[];
  replyCount?: number;
  isSaved?: boolean;
  isEdited?: boolean;
  isPinned?: boolean;
  isDeleted?: boolean;
  isRemoved?: boolean;
  isOptimistic?: boolean;
  likeCount: number;
  isLiked: boolean;
}

export type CommentMap = Map<string, Comment>;

export interface DiscussionCallbacks {
  onVote?: (
    commentId: string,
    vote: VoteType,
    comment: Comment,
  ) => Promise<void> | void;
  onReply?: (
    commentId: string,
    content: string,
    comment: Comment,
  ) => Promise<Comment | null> | Comment | null | void;
  onReport?: (
    commentId: string,
    reason: string,
    comment: Comment,
  ) => Promise<void> | void;
  onShare?: (commentId: string, comment: Comment) => void;
  onSave?: (
    commentId: string,
    saved: boolean,
    comment: Comment,
  ) => Promise<void> | void;
  onLoadReplies?: (commentId: string, comment: Comment) => Promise<Comment[]>;
  onProfileClick?: (authorId: string, author: CommentAuthor) => void;
  onAward?: (commentId: string, comment: Comment) => void;
  onEdit?: (
    commentId: string,
    content: string,
    comment: Comment,
  ) => Promise<void> | void;
  onDelete?: (commentId: string, comment: Comment) => Promise<void> | void;
  onCollapse?: (commentId: string, collapsed: boolean) => void;
  onViewThread?: (commentId: string, comment: Comment) => void;
}

export interface DiscussionFeatures {
  showVotes?: boolean;
  showReplies?: boolean;
  showShare?: boolean;
  showSave?: boolean;
  showReport?: boolean;
  showAwards?: boolean;
  showFlair?: boolean;
  showTimestamp?: boolean;
  showAvatar?: boolean;
  showScore?: boolean;
  showMoreOptions?: boolean;
  showCollapseButton?: boolean;
  collapsible?: boolean;
  lazyLoadReplies?: boolean;
  maxDepth?: number;
  showViewThread?: boolean;
  inlineRepliesFromDepth?: number;
  dateFormat?: (date: string | Date) => string;
  scoreFormat?: (score: number) => string;
  renderBody?: (body: string, comment: Comment) => React.ReactNode;
  renderAvatar?: (author: CommentAuthor) => React.ReactNode;
  reportReasons?: string[];
}

export interface DiscussionProps {
  comments: Comment[];
  callbacks?: DiscussionCallbacks;
  features?: DiscussionFeatures;
  className?: string;
  isAuthenticated?: boolean;
  isLoading?: boolean;
  currentUserId?: string | null;
  showCollapsableIcon?: boolean;
  renderComments?: (comments: Comment[]) => React.ReactNode;
}

export interface DiscussionContextValue {
  callbacks: DiscussionCallbacks;
  features: Required<DiscussionFeatures>;
  commentMap: CommentMap;
  voteState: Map<string, VoteType>;
  saveState: Map<string, boolean>;
  collapseState: Map<string, boolean>;
  loadingState: Map<string, boolean>;
  repliesState: Map<string, Comment[]>;
  dynamicReplies: Map<string, Comment[]>;
  isAuthenticated: boolean;
  currentUserId?: string | null;
  setVote: (id: string, vote: VoteType) => void;
  setSave: (id: string, saved: boolean) => void;
  setCollapse: (id: string, collapsed: boolean) => void;
  setLoading: (id: string, loading: boolean) => void;
  setReplies: (id: string, replies: Comment[]) => void;
  addReply: (parentId: string, reply: Comment) => void;
}
