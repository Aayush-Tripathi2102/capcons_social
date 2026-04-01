"use client";

import { useCallback, useMemo } from "react";
import { useGetPostsInfiniteForProfile } from "@/hooks/api/feed/queries";
import { useGetProfile } from "@/hooks/api/profile/queries";
import { useProfileContext } from "./Profile.context";
import dynamic from "next/dynamic";
import { SuggestedCardLoader } from "../common/SuggestedCardLoader";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import type { PostData } from "@/components/feed/type";
import { ProfileFeedSkeleton } from "@/app/social/_components/ProfileFeedSkeleton";
import PostLoader from "@/app/social/_components/PostLoader";

const SuggestedCard = dynamic(() => import("../common/suggestedCard"), {
  loading: () => <SuggestedCardLoader />,
});

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  loading: () => <PostLoader />,
  ssr: false,
});

export function ProfilePinned() {
  const { id, type } = useProfileContext();
  console.log("id", id)

  const { data: profile } = useGetProfile();
  const {
    data: feedsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useGetPostsInfiniteForProfile(id, type);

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

  const handleLoadMore = useCallback(async () => {
    await fetchNextPage();
  }, [fetchNextPage]);

  const renderPost = useCallback((post: PostData) => {
    return <CapconsPost data={post} />;
  }, []);

  const getPostKey = useCallback((post: PostData, index: number) => {
    return post.id || `${post.sourceType ?? "post"}-${index}`;
  }, []);

  const FeedLoader = useCallback(() => {
    return (
      <div className="flex justify-center py-4">
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <div className="h-4 w-4 animate-spin rounded-full border-b-2 border-primary"></div>
          <span>Loading more items...</span>
        </div>
      </div>
    );
  }, []);

  if (isLoading) {
    return <ProfileFeedSkeleton />;
  }

  if (!feedsData) return null;
  // return <ProfileFeedSkeleton/>
  return (
    <div className="flex min-w-0 flex-col">
      <SuggestedCard type={type} />
      <InfiniteScroll
        items={posts}
        hasNextPage={canLoadMore}
        isLoading={isFetchingNextPage}
        onLoadMore={handleLoadMore}
        renderItem={renderPost}
        getItemKey={getPostKey}
        virtualized={false}
        maxRenderedItems={40}
        estimateSize={() => 520}
        threshold={100}
        loader={FeedLoader}
        endMessage={null}
      />
    </div>
  );
}
