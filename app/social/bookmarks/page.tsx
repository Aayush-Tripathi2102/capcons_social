"use client";
import React, { useState } from "react";
import { HomeSidebar } from "../_components/HomeSidebar";
import BookmarksHeader from "./_components/BookmarksHeader";
import { useGetBookmarks } from "@/hooks/api/feed/queries";
import ContainerLayout from "@/components/layout/ContainerLayout";
import CapconsPost from "@/components/feed/CapconsPost";

export default function BookmarkPage() {
  const { data: posts } = useGetBookmarks();

  return (
    <>
      <ContainerLayout
        header={<BookmarksHeader />}
        leftChildren={
          <>
            <div className="flex flex-col">
              {(posts ?? []).map((post) => (
                <CapconsPost
                  data={post}
                  key={post.id}
                  className="first:border-t-0!"
                />
              ))}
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
