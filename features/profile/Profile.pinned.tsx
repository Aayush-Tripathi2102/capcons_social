"use client";

import { useCallback, useMemo } from "react";
import { useCreatePost, useGetPostsInfiniteForProfile } from "@/hooks/api/feed/queries";
import { useGetProfile } from "@/hooks/api/profile/queries";
import { useProfileContext } from "./Profile.context";
import dynamic from "next/dynamic";
import { SuggestedCardLoader } from "../common/SuggestedCardLoader";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import type { PostData } from "@/components/feed/type";
import { ProfileFeedSkeleton } from "@/app/social/_components/ProfileFeedSkeleton";
import PostLoader from "@/app/social/_components/PostLoader";
import EditorLoader from "@/app/social/_components/EditorLoader";
import { localStorageService } from "@/lib/localStorage";
import { isItMyCtx } from "@/lib/utils";

const SuggestedCard = dynamic(() => import("../common/suggestedCard"), {
  loading: () => <SuggestedCardLoader />,
});

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  loading: () => <PostLoader />,
  ssr: false,
});

const Editor = dynamic(
  () => import("@/components/posts/_editor/editor").then((mod) => mod.Editor),
  {
    loading: () => <EditorLoader />,
    ssr: false,
  },
);

export function ProfilePinned() {
  const { isLoading: isProfileLoading, data: profileCtx } = useProfileContext();
  if (isProfileLoading || !profileCtx?.id) {
    return <ProfileFeedSkeleton />;
  }
  return <ProfilePinnedInner />;
}

function ProfilePinnedInner() {
  const { id, type } = useProfileContext();
  const { mutateAsync: createPost } = useCreatePost();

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
  return (
    <div className="flex min-w-0 flex-col">
      {isItMyCtx(id) && (
        <Editor
          className="border-t-0! border-b!"
          onSubmit={async (data) => {
            const autherId = localStorageService.getActiveUserId() ?? "";
            const media = data.media.map((item) => item.url);
          const isPoll = data.poll !== null ? true : false;

          if (!isPoll) {
            await createPost({
              author_id: autherId,
              author_type: "user",
              content: data.content,
              links: media,
              tags: data.hashtags,
              is_poll: isPoll,
            });
          } else {
            await createPost({
              author_id: autherId,
              author_type: "user",
              content: "",
              links: media,
              tags: data.hashtags,
              is_poll: isPoll,
              poll: {
                question: data.content,
                options:
                  data.poll?.options.map((option) => {
                    return {
                      id: "",
                      text: option.text,
                      votes: 0,
                    };
                  }) || [],
                expires_at: data.poll?.duration || "0",
                is_active: true,
              },
            });
          }
        }}
      />)}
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
