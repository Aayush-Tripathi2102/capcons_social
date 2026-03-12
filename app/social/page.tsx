"use client";
import React from "react";
import { FeedsHeader } from "@/components/layout/feedsHeader";
import { XPost } from "@/components/posts/CapconsPost";
import { postsData } from "@/lib/demo";
import { HomeSidebar } from "./_components/HomeSidebar";
import { MinimalExample } from "@/components/posts/_editor/example";
import { withOnboardingGuard } from "../(auth)/register/_components/guard";

const Socail = () => {
  return (
    <>
      <div className="flex-1 bg-card w-full pb-20 min-h-svh">
        <FeedsHeader />
        <MinimalExample />
        {postsData.map((post, i) => (
          <XPost key={i} data={post} />
        ))}
      </div>
      <div className="w-80 hidden md:block shrink-0  float-right  h-screen">
        <HomeSidebar />
      </div>
    </>
  );
};

export default withOnboardingGuard(Socail);
