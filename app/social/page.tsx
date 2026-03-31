"use client";
import React from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { HomeSidebar } from "./_components/HomeSidebar";
import { withOnboardingGuard } from "../(auth)/register/_components/guard";
import { useCreatePost, useGetFeedsInfinite } from "@/hooks/api";
import { localStorageService } from "@/lib/localStorage";
import { InfiniteScroll } from "@/components/feed/components/InfiniteScroll";
import dynamic from "next/dynamic";
import PostLoader from "./_components/PostLoader";
import EditorLoader from "./_components/EditorLoader";

const MinimalExample = dynamic(
  () =>
    import("@/components/posts/_editor/example").then(
      (mod) => mod.MinimalExample,
    ),
  {
    loading: () => <EditorLoader />,
    ssr: false,
  },
);

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  loading: () => <PostLoader />,
  ssr: false,
});

const Socail = () => {
  const {
    data: posts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetFeedsInfinite();
  const { mutateAsync: createPost } = useCreatePost();

  return (
    <>
      <div className="flex-1 bg-card max-w-150! w-full min-w-0 pb-20 min-h-svh">
        <FeedsHeader />
        <MinimalExample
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
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
};

export default withOnboardingGuard(Socail);
