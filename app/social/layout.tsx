export const dynamic = "force-dynamic";
import React from "react";
import { MobileNavigation } from "@/components/MobileNavigation";
import { SocialContainer } from "@/components/layout/SocialContainer";
import nextDynamic from "next/dynamic";
import { LeftSideBarLoader } from "./_components/LeftSideBarLoader";
import { CreatePostButton } from "./_components/CreatePostButton";

const Sidebar = nextDynamic(() => import("@/components/layout/Sidebar"), {
  loading: () => <LeftSideBarLoader />,
});

export default function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="max-w-300! min-w-0!  mx-auto min-h-svh flex flex-row w-full">
        <Sidebar />
        <SocialContainer>{children}</SocialContainer>
      </div>
      <div className="relative">
        <CreatePostButton />
      </div>
      <MobileNavigation />
    </div>
  );
}
