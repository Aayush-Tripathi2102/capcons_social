"use client";
import CapconsPost from "@/components/feed/CapconsPost";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { useGetCommentsInfinite } from "@/hooks/api";
import type { TCommentResponse } from "@/hooks/api/engagement/types";
import { InfiniteData } from "@tanstack/react-query";
import { useGetPostById } from "@/hooks/api/feed/queries";
import React from "react";
import { PostComments } from "./_components/comments";

export default function PostWrapper({ id }: { id: string }) {
  const { data: post } = useGetPostById({ id, enabled: !!id });
  const { data: comments } = useGetCommentsInfinite({
    targetId: id,
    targetType: "post",
    length: 10,
  });
  console.log(comments);
  return (
    <div className="flex-1 bg-card max-w-150! w-full min-w-0 pb-20 min-h-svh">
      <FeedsHeader />
      <CapconsPost data={post} isRedirect={false} className="border-t-0!" />
      <PostComments commentsData={comments as unknown as InfiniteData<TCommentResponse>} />
    </div>
  );
}
