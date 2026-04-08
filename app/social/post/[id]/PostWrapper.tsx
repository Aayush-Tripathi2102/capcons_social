"use client";

import { FeedsHeader } from "@/components/layout/feedsHeader";
import { useGetPostById } from "@/hooks/api/feed/queries";
import { localStorageService } from "@/lib/localStorage";

import { PostComments } from "./_components/comments";

export default function PostWrapper({ id }: { id: string }) {
  const { data: post } = useGetPostById({ id, enabled: !!id });
  const isAuthenticated = Boolean(localStorageService.getActiveUserId());

  return (
    <div className="flex-1 bg-card max-w-150! w-full min-w-0 pb-20 min-h-svh">
      <FeedsHeader />
      <PostComments isAuthenticated={isAuthenticated} post={post} postId={id} />
    </div>
  );
}
