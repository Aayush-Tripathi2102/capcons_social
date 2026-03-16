"use client";
import React, { useCallback } from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { XPost } from "@/components/posts/CapconsPost";
import { HomeSidebar } from "./_components/HomeSidebar";
import { MinimalExample } from "@/components/posts/_editor/example";
import { withOnboardingGuard } from "../(auth)/register/_components/guard";
import { useGetFeedsInfinite } from "@/hooks/api";
import { InfiniteScroll } from "@/components/InfiniteScroll";

const Socail = () => {
  const {
    data: feedsData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetFeedsInfinite();
  console.log(feedsData);

  const posts = feedsData?.pages.flatMap((page) => page.items) ?? [];

  return (
    <>
      <div className="flex-1 bg-card w-full pb-20 min-h-svh">
        <FeedsHeader />
        <MinimalExample
          onSubmit={(data) => {
            console.log(data);
          }}
        />
        <InfiniteScroll
          items={posts}
          estimateSize={160}
          hasMore={!!hasNextPage}
          isLoading={isFetchingNextPage}
          onLoadMore={fetchNextPage}
          className="flex-1"
          renderItem={(post) => <XPost data={post} />}
        />
      </div>
      <div className="w-80 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
};

export default withOnboardingGuard(Socail);
