"use client";

import { useCallback, useMemo, useRef } from "react";
import { CapconsPost } from "@/components/posts/CapconsPost";
import {
  useGetPostsInfiniteForProfile,
} from "@/hooks/api/feed/queries";
import { useGetProfile } from "@/hooks/api/profile/queries";
import { useProfileContext } from "./Profile.context";
import SuggestedCard from "../common/suggestedCard";

export function ProfilePinned() {
  const { id, type } = useProfileContext();

  const { data: profile } = useGetProfile();
  const {
    data: feedsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetPostsInfiniteForProfile(id, type);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const posts = useMemo(() => {
    const seenIds = new Set<string>();

    return (feedsData?.pages ?? []).flatMap((page) =>
      page?.items?.flatMap((post) => {
        const postId = post.id;

        if (postId && seenIds.has(postId)) {
          return [];
        }

        if (postId) {
          seenIds.add(postId);
        }

        return [
          {
            ...post,
            author:
              post.author && post.author !== "Unknown User"
                ? post.author
                : profile?.name || profile?.username || "Unknown User",
            username:
              post.username && post.username !== "unknown"
                ? post.username
                : profile?.username || "unknown",
            avatar: post.avatar || profile?.profile_picture,
          },
        ];
      }),
    );
  }, [
    feedsData?.pages,
    profile?.name,
    profile?.profile_picture,
    profile?.username,
  ]);

  const rawPostCount = useMemo(
    () =>
      (feedsData?.pages ?? []).reduce(
        (count, page) => count + (page?.items?.length ?? 0),
        0,
      ),
    [feedsData?.pages],
  );
  const canLoadMore = !!hasNextPage && posts?.length === rawPostCount;

  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      observerRef.current?.disconnect();
      if (!node || !canLoadMore) return;

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !isFetchingNextPage) {
            fetchNextPage();
          }
        },
        {
          threshold: 0.1,
        },
      );

      observerRef.current.observe(node);
    },
    [canLoadMore, fetchNextPage, isFetchingNextPage],
  );

  if (!feedsData) return null;

  return (
    <div className="flex min-w-0 flex-col">
      <SuggestedCard type={type} />
      {posts.map((post) => (
        <CapconsPost
          key={post?.id ?? `${post?.authorId}-${post?.time}`}
          data={post}
        />
      ))}

      {canLoadMore && (
        <div ref={sentinelRef} className="flex w-full justify-center py-8">
          {isFetchingNextPage && (
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          )}
        </div>
      )}
    </div>
  );
}
