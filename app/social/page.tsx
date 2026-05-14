"use client";
import React, { Suspense, useCallback } from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { HomeSidebar } from "./_components/HomeSidebar";
import { withOnboardingGuard } from "../(auth)/register/_components/guard";
import { useCreatePost, useGetFeedsInfinite } from "@/hooks/api";
import { localStorageService } from "@/lib/localStorage";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import dynamic from "next/dynamic";
import PostLoader from "./_components/PostLoader";
import EditorLoader from "./_components/EditorLoader";
import type { PostData } from "@/components/feed/type";
import { CreatePostButton } from "./_components/CreatePostButton";
import { SocialPageLoader } from "./loading";

const Editor = dynamic(
  () => import("@/components/posts/_editor/editor").then((mod) => mod.Editor),
  {
    loading: () => <EditorLoader />,
    ssr: false,
  },
);

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  loading: () => <PostLoader />,
  ssr: false,
});

function SocialFeed() {
  const {
    data: posts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetFeedsInfinite();
  const { mutateAsync: createPost } = useCreatePost();

  const handleLoadMore = useCallback(async () => {
    await fetchNextPage();
  }, [fetchNextPage]);

  const renderPost = useCallback((post: PostData) => {
    return <CapconsPost data={post} />;
  }, []);

  const getPostKey = useCallback((post: PostData, index: number) => {
    return `${post.id || (post.sourceType ?? "post")}-${index}`;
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

  return (
    <>
      <div className="flex-1 bg-card md:max-w-150! w-full min-w-0 pb-20 min-h-svh">
        <FeedsHeader />
        <Editor
          className="border-t-0!"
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
                // mentions: data.mentions,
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
        />
        <InfiniteScroll
          items={posts}
          hasNextPage={hasNextPage}
          isLoading={isFetchingNextPage}
          onLoadMore={handleLoadMore}
          renderItem={renderPost}
          getItemKey={getPostKey}
          virtualized={false}
          maxRenderedItems={40}
          estimateSize={() => 520}
          threshold={100}
          overscan={5}
          loader={FeedLoader}
          endMessage={null}
        />
        <div className="relative">
          <CreatePostButton />
        </div>
      </div>
      <div className="min-w-90 lg:w-90 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}

const Socail = () => (
  <Suspense fallback={<SocialPageLoader />}>
    <SocialFeed />
  </Suspense>
);

export default withOnboardingGuard(Socail);
