"use client";
import React from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { CapconsPost } from "@/components/posts/CapconsPost";
import { HomeSidebar } from "./_components/HomeSidebar";
import { MinimalExample } from "@/components/posts/_editor/example";
import { withOnboardingGuard } from "../(auth)/register/_components/guard";
import { useCreatePost, useGetFeedsInfinite } from "@/hooks/api";
import { InfiniteScroll } from "@/components/InfiniteScroll";
import { localStorageService } from "@/lib/localStorage";

const Socail = () => {
  // const {
  //   data: feedsData,
  //   fetchNextPage,
  //   hasNextPage,
  //   isFetchingNextPage,
  // } = useGetFeedsInfinite({});
  // console.log(feedsData);
  // const { mutateAsync: createPost } = useCreatePost();

  const posts = feedsData?.pages.flatMap((page) => page.items) ?? [];
  

  return (
    <>
      <div className="flex-1 bg-card w-full pb-20 min-h-svh">
        <FeedsHeader />
        <MinimalExample
          className="border-none!"
          onSubmit={async (data) => {
            const autherId = localStorageService.getActiveUserId() ?? "";
            console.log(data);
            const media = data.media.map((item) => item.url);
            console.log(media);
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
          estimateSize={160}
          hasMore={!!hasNextPage}
          isLoading={isFetchingNextPage}
          onLoadMore={fetchNextPage}
          className="flex-1"
          renderItem={(post) => <CapconsPost data={post} />}
        />
      </div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
};

export default withOnboardingGuard(Socail);
