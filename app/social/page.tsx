import React from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { XPost } from "@/components/posts/CapconsPost";
import { postsData } from "@/lib/demo";
import Link from "next/link";
import { HomeSidebar } from "./_components/HomeSidebar";
import { PostCreationTextEditor } from "@/components/posts/postCreationTextEditor";
import { MinimalExample } from "@/components/posts/_editor/example";

export default function page() {
  return (
    <>
      <div className="flex-1 w-full min-h-screen">
        <FeedsHeader />
        <MinimalExample />
        {postsData.map((post, i) => (
          //   <Link href={`/post/${i}`}>
          <XPost key={i} data={post} />
          //   </Link>
        ))}
      </div>
      <div className="w-80 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
}
