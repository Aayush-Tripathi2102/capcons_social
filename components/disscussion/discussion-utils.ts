"use client";

import { formatDistanceToNowStrict } from "date-fns";

import type { TEngagementCommentRecord } from "@/hooks/api/engagement/types";
import type { Comment, CommentMap, DiscussionFeatures } from "./types";

export function createClientReplyId() {
  return `reply-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function mapEngagementCommentToDiscussionComment(
  comment: TEngagementCommentRecord,
  fallbackIndex: number,
  parentId?: string,
): Comment {
  return {
    id: comment.comment_id || comment._id || `comment-${fallbackIndex}`,
    parentId,
    author: {
      id: comment.author_id || "unknown",
      name: comment.author_name || comment.author?.name || "User",
      avatar: comment.author_pfp_url || comment.author?.avatar,
      slug: comment.author_slug || "",
    },
    body: comment.text || comment.content || "",
    score: comment.likes_count || 0,
    isEdited: Boolean(comment.edited_at),
    isLiked: comment.is_liked || false,
    likeCount: comment.likes_count || 0,
    createdAt: comment.created_at || new Date().toISOString(),
    replyCount: comment.replies_count ?? comment.replies?.length ?? 0,
  };
}

const DEFAULT_REPORT_REASONS = [
  "Spam",
  "Harassment or bullying",
  "Hate speech",
  "Misinformation",
  "Violence or threatening content",
  "Sexual content",
  "Other",
];

const DEPTH_COLORS: string[] = [
  "hsl(210, 80%, 58%)",
  "hsl(142, 60%, 45%)",
  "hsl(25, 90%, 55%)",
  "hsl(280, 60%, 60%)",
  "hsl(340, 75%, 58%)",
  "hsl(48, 90%, 50%)",
  "hsl(190, 75%, 48%)",
  "hsl(160, 65%, 42%)",
];

export const ROOT_COMMENT_DEPTH = 2;
export const MAX_VISIBLE_REPLY_LEVELS = 2;
export const MAX_VISIBLE_COMMENT_DEPTH =
  ROOT_COMMENT_DEPTH + MAX_VISIBLE_REPLY_LEVELS;

export function buildCommentMap(comments: Comment[]): CommentMap {
  const map: CommentMap = new Map();

  function traverse(list: Comment[]) {
    for (const comment of list) {
      map.set(comment.id, comment);

      if (comment.replies?.length) {
        traverse(comment.replies);
      }
    }
  }

  traverse(comments);

  return map;
}

export function getDepthColor(depth: number) {
  return DEPTH_COLORS[depth % DEPTH_COLORS.length] ?? DEPTH_COLORS[0]!;
}

export function defaultDateFormat(date: string | Date) {
  const normalizedDate = typeof date === "string" ? new Date(date) : date;

  return formatDistanceToNowStrict(normalizedDate, { addSuffix: true });
}

export function defaultScoreFormat(score: number) {
  const absolute = Math.abs(score);

  if (absolute >= 1_000_000) {
    return `${(score / 1_000_000).toFixed(1)}M`;
  }

  if (absolute >= 1_000) {
    return `${(score / 1_000).toFixed(1)}k`;
  }

  return String(score);
}

export function dedupeComments(comments: Comment[]) {
  const seen = new Set<string>();

  return comments.filter((comment) => {
    if (seen.has(comment.id)) {
      return false;
    }

    if (comment.isOptimistic) {
      const matchingPersistedComment = comments.find((candidate) => {
        if (candidate.id === comment.id || candidate.isOptimistic) {
          return false;
        }

        const optimisticCreatedAt = new Date(comment.createdAt).getTime();
        const persistedCreatedAt = new Date(candidate.createdAt).getTime();
        const createdWithinSameMinute =
          Number.isFinite(optimisticCreatedAt) &&
          Number.isFinite(persistedCreatedAt) &&
          Math.abs(optimisticCreatedAt - persistedCreatedAt) < 60_000;

        return (
          candidate.parentId === comment.parentId &&
          candidate.author.id === comment.author.id &&
          candidate.body.trim() === comment.body.trim() &&
          createdWithinSameMinute
        );
      });

      if (matchingPersistedComment) {
        return false;
      }
    }

    seen.add(comment.id);

    return true;
  });
}

export const DEFAULT_FEATURES: Required<DiscussionFeatures> = {
  showVotes: true,
  showReplies: true,
  showShare: true,
  showSave: true,
  showReport: true,
  showAwards: true,
  showFlair: true,
  showTimestamp: true,
  showAvatar: true,
  showScore: true,
  showMoreOptions: true,
  showCollapseButton: true,
  collapsible: true,
  lazyLoadReplies: false,
  maxDepth: MAX_VISIBLE_COMMENT_DEPTH,
  showViewThread: true,
  inlineRepliesFromDepth: 1,
  dateFormat: defaultDateFormat,
  scoreFormat: defaultScoreFormat,
  renderBody: (body) => body,
  renderAvatar: () => null,
  reportReasons: DEFAULT_REPORT_REASONS,
};
