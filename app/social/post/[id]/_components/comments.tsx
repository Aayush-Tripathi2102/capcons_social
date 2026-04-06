import * as React from "react";
import { Discussion, Comment } from "@/components/disscussion/Disscussion";
import { InfiniteData } from "@tanstack/react-query";
import type { TCommentResponse } from "@/hooks/api/engagement/types";
import type { TComment, TReply } from "@/hooks/api/feed/types";

type FlexAuthor = { name?: string; avatar?: string };

type FlexComment = TComment & {
  _id?: string;
  author_name?: string;
  author_pfp_url?: string;
  author?: FlexAuthor;
  content?: string;
  likes?: number;
  likes_count?: number;
  replies?: FlexReply[];
};

type FlexReply = TReply & {
  _id?: string;
  author_name?: string;
  author_pfp_url?: string;
  author?: FlexAuthor;
  content?: string;
  likes?: number;
};

export function PostComments({
  commentsData,
}: {
  commentsData?: InfiniteData<TCommentResponse>;
}) {
  const mappedComments: Comment[] = React.useMemo(() => {
    if (!commentsData?.pages) return [];

    const allComments = commentsData.pages.flatMap((page) => page.data || []);

    return allComments.map((tc: FlexComment, i: number) => ({
      id: tc.comment_id || tc._id || `comment-${i}`,
      author: {
        id: tc.author_id || "unknown",
        name: tc.author_name || tc.author?.name || "User",
        avatar: tc.author_pfp_url || tc.author?.avatar,
      },
      body: tc.text || tc.content || "",
      score: tc.likes || tc.likes_count || 0,
      createdAt: tc.created_at || new Date(),
      replies: tc.replies?.map((r: FlexReply, j: number) => ({
        id: r.reply_id || r._id || `reply-${i}-${j}`,
        parentId: tc.comment_id || tc._id,
        author: {
          id: r.author_id || "unknown",
          name: r.author_name || r.author?.name || "User",
          avatar: r.author_pfp_url || r.author?.avatar,
        },
        body: r.text || r.content || "",
        score: r.likes || 0,
        createdAt: r.created_at || new Date(),
      })),
    }));
  }, [commentsData]);

  return (
    <div className="w-full px-4 sm:px-6 pb-6">
      <Discussion comments={mappedComments} />
    </div>
  );
}
