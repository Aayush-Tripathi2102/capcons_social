"use client";

import CapconsPost from "@/components/feed/CapconsPost";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { useGetPostById } from "@/hooks/api/feed/queries";
import { localStorageService } from "@/lib/localStorage";

import { PostComments } from "./_components/comments";
import { useEffect, useRef, useState } from "react";

export default function PostWrapper({ id }: { id: string }) {
  const { data: post } = useGetPostById({ id, enabled: !!id });
  const postRef = useRef<HTMLDivElement>(null);

  const isAuthenticated = Boolean(localStorageService.getActiveUserId());
  const [postHeight, setPostHeight] = useState<number>(0);

  useEffect(() => {
    if (postRef.current) {
      setPostHeight(postRef.current.offsetHeight);
    }
  }, [postRef]);


  return (
    <div className="flex-1 bg-card max-w-150! w-full min-w-0 pb-20 min-h-svh">
      <FeedsHeader />
      <div ref={postRef}>
      <CapconsPost data={post} isRedirect={false} className="border-t-0! border-b" />
      </div>
      <PostComments
        isAuthenticated={isAuthenticated}
        postId={id}
        postContainerHeight={postHeight}
      />
    </div>
  );
}
