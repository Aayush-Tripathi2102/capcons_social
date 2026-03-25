"use client";
import React from "react";
import { HomeSidebar } from "../_components/HomeSidebar";
import BookmarksHeader from "./_components/BookmarksHeader";
import { CapconsPost } from "@/components/posts/CapconsPost";
import { useGetBookmarks } from "@/hooks/api/feed/queries";

export default function BookmarkPage() {
  const { data: posts } = useGetBookmarks();


  return (
    <>
      <div className="flex-1 bg-card w-150 pb-20 min-h-svh">
          <BookmarksHeader />
          <div className="flex flex-col">
            {(posts ?? []).map((post) => (
              <CapconsPost data={post} key={post.id} className="first:border-t-0!" />
            ))}
          </div>
      </div>
      <div className="w-100 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
