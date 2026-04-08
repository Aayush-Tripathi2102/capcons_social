// hooks/api/engagement/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";
import type { TComment, TReply } from "../feed/types";

/* -------------------------------------------------------------------------- */
/*                               Request DTOs                                 */
/* -------------------------------------------------------------------------- */

export type TTargetType = "post" | "comment";

export type TGetCommentsDTO = {
  targetId: string;
  targetType: TTargetType;
  page?: number;
  length?: number;
};

export type TCreateCommentDTO = {
  target_id: string;
  target_type: TTargetType;
  content: string;
  parent_comment_id?: string; // used for replies
};

export type TDeleteCommentDTO = {
  comment_id: string;
};

export type TUpdateCommentDTO = {
  comment_id: string;
  content: string;
};

export type TVotePollDTO = {
  poll_id: string;
  option_id: string;
};

export type TEngagementAuthorSnapshot = {
  name?: string;
  avatar?: string;
};

export type TEngagementReplyRecord = TReply & {
  _id?: string;
  author_name?: string;
  author_pfp_url?: string;
  author?: TEngagementAuthorSnapshot;
  content?: string;
  edited_at?: string;
  likes?: number;
  likes_count?: number;
};

export type TEngagementCommentRecord = TComment & {
  _id?: string;
  author_name?: string;
  author_pfp_url?: string;
  author?: TEngagementAuthorSnapshot;
  author_slug?: string;
  content?: string;
  edited_at?: string;
  is_liked?: boolean;
  likes_count?: number;
  replies?: TEngagementReplyRecord[];
  replies_count?: number;
};

/* -------------------------------------------------------------------------- */
/*                               Response Types                               */
/* -------------------------------------------------------------------------- */

export type TCommentResponse = TApiBaseResponse & {
  data: TComment[];
  count: number;
};

export type TCreateCommentResponse = TApiBaseResponse & {
  data?: {
    _id?: string;
    comment_id?: string;
    reply_id?: string;
  };
};

export type TUpdateCommentResponse = TApiBaseResponse & {
  data?: {
    _id?: string;
    comment_id?: string;
    edited_at?: string;
  };
};

export type TVotePollResponse = TApiBaseResponse;
