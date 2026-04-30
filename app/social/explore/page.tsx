"use client";
import ContainerLayout from "@/components/layout/ContainerLayout";
import { HomeSidebar } from "../_components/HomeSidebar";
import { useGetExplore } from "@/hooks/api/feed/queries";
import dynamic from "next/dynamic";
import PostLoader from "../_components/PostLoader";
import ExploreHeader from "./_components/ExploreHeader";
import { EllipsisIcon } from "lucide-react";
import { Menu, MenuItem, MenuPopup, MenuTrigger } from "@/components/ui/menu";
import { CircleCard } from "./_components/CircleCard";
import { HashtagSkeleton } from "./_components/HashtagSkeleton";
import { CircleCardSkeleton } from "./_components/CircleCardSkeleton";

const CapconsPost = dynamic(() => import("@/components/feed/CapconsPost"), {
  ssr: false,
  loading: () => <PostLoader />,
});

const options = [
  {
    value: "edit",
    label: "Edit",
  },
  {
    value: "delete",
    label: "Delete",
  },
];

export default function ExplorePage() {
  const { data: exploreData, isPending: isExplorePending } = useGetExplore();

  const { trending_posts } = exploreData || {};
  const { trending_hashtags } = exploreData || {};
  const { popular_circles } = exploreData || {};

  return (
    <>
      <ContainerLayout
        header={<ExploreHeader />}
        leftChildren={
          <>
            <div className="mt-4 px-4">
              <div className="text-base py-2 font-semibold">
                Trending Hastags
              </div>
              <div className="flex flex-col gap-2">
                {isExplorePending ? (
                  <HashtagSkeleton />
                ) : (
                  (trending_hashtags ?? []).map((tag, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-4"
                    >
                      <div className="flex flex-col gap-1">
                        <div className="text-sm font-medium">#{tag.tags}</div>
                        <div className="text-xs text-muted-foreground">
                          {tag.total} posts
                        </div>
                      </div>
                      <Menu>
                        <MenuTrigger
                          render={
                            <div className="border-none cursor-pointer">
                              <EllipsisIcon
                                aria-hidden
                                className="size-4 text-muted-foreground"
                              />
                            </div>
                          }
                        ></MenuTrigger>
                        <MenuPopup align="end">
                          {options.map((option, idx) => (
                            <MenuItem key={idx}>{option.label}</MenuItem>
                          ))}
                        </MenuPopup>
                      </Menu>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="mt-4 px-4">
              <div className="text-base py-2 font-semibold">
                Popular circle and communities
              </div>
              <div className="flex flex-col gap-4 mt-2">
                {isExplorePending ? (
                  <CircleCardSkeleton count={5} />
                ) : (
                  (popular_circles ?? []).map((circle, idx) => (
                    <CircleCard key={idx} circle={circle} />
                  ))
                )}
              </div>
            </div>
            <div className="mt-4">
              <div className="text-base px-4 py-2 font-semibold">
                Trending Posts
              </div>
              <div>
                {isExplorePending ? (
                  <PostLoader />
                ) : (
                  (trending_posts ?? []).map((post, idx) => (
                    <CapconsPost
                      data={post}
                      key={idx}
                      className="first:border-t-0!"
                      redirectPostId={post.id}
                    />
                  ))
                )}
              </div>
            </div>
          </>
        }
        rightChildren={
          <>
            <HomeSidebar />
          </>
        }
      />
    </>
  );
}
