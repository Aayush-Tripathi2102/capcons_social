// hooks/api/engagement/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";
import type { TComment } from "../feed/types";

/* -------------------------------------------------------------------------- */
/*                               Request DTOs                                 */
/* -------------------------------------------------------------------------- */

export type TGetCommentsDTO = {
  targetId: string;
  targetType: string;
  page?: number;
  length?: number;
};

export type TCreateCommentDTO = {
  target_id: string;
  target_type: string;
  content: string;
  parent_comment_id?: string; // used for replies
};

export type TDeleteCommentDTO = {
  comment_id: string;
};

export type TVotePollDTO = {
  poll_id: string;
  option_id: string;
};

/* -------------------------------------------------------------------------- */
/*                               Response Types                               */
/* -------------------------------------------------------------------------- */

export type TCommentResponse = TApiBaseResponse & {
  data: TComment[];
  count: number;
};

export type TVotePollResponse = TApiBaseResponse;
