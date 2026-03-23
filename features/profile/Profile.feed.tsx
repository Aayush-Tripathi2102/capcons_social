"use client";

import { useCallback, startTransition } from "react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useProfileContext } from "./Profile.context";
import { queryKeys } from "@/lib/query-keys";
import { fetchFeed } from "@/lib/api/profile.api";
import { PostCard } from "./PostCard";
import type { FeedMode } from "@/lib/types/profile.types";

export function ProfileFeed({ mode = "posts" }: { mode?: FeedMode }) {
  const { user: userData } = useProfileContext();
  const user = userData?.data

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useInfiniteQuery({
      queryKey: queryKeys.feed(user?._id ?? "", mode),
      queryFn: ({ pageParam }) =>
        fetchFeed(user?._id ?? "", mode, pageParam as string | undefined),
      initialPageParam: undefined as string | undefined,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      enabled: !!user?._id,
      staleTime: 30_000,
    });

  const posts = data?.pages.flatMap((p) => p.posts) ?? [];

  // Sentinel ref callback pattern for intersection observer - zero useEffect
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node || !hasNextPage || isFetchingNextPage) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            startTransition(() => {
              void fetchNextPage();
            });
          }
        },
        { rootMargin: "0px 0px 100px 0px", threshold: 0 },
      );

      observer.observe(node);
      return () => observer.disconnect();
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage],
  );

  if (isLoading) {
    return (
      <section aria-busy="true">
        {Array.from({ length: 3 }).map((_, i) => (
          <PostCard.Skeleton key={i} />
        ))}
      </section>
    );
  }

  if (posts.length === 0 && !isFetchingNextPage) {
    return (
      <div className="flex flex-col items-center justify-center py-[4rem] px-[2rem] text-center">
        <h3 className="text-xl font-bold text-text-primary mb-[0.25rem]">
          No {mode} yet
        </h3>
        <p className="text-[0.9375rem] text-text-secondary">
          When they do, they&apos;ll show up here.
        </p>
      </div>
    );
  }

  return (
    <section aria-label={`${mode} feed`}>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {isFetchingNextPage && <PostCard.Skeleton />}

      {hasNextPage && (
        <div ref={sentinelRef} className="h-[1rem]" aria-hidden="true" />
      )}
    </section>
  );
}
