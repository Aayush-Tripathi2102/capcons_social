"use client";

import { useCallback, useMemo, useRef } from "react";
import { useGetPostsInfiniteForProfile } from "@/hooks/api/feed/queries";
import { useGetProfile } from "@/hooks/api/profile/queries";
import { useProfileContext } from "./Profile.context";
import SuggestedCard from "../common/suggestedCard";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import CapconsPost from "@/components/feed/CapconsPost";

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
      <InfiniteScroll
        items={posts}
        hasNextPage={hasNextPage}
        isLoading={isFetchingNextPage}
        onLoadMore={async () => {
          await fetchNextPage();
        }}
        renderItem={(post) => <CapconsPost data={post} />}
        threshold={100}
        loader={() => (
          <div className="flex justify-center py-4">
            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Loading more items...</span>
            </div>
          </div>
        )}
        endMessage={null}
      />
    </div>
  );
}
