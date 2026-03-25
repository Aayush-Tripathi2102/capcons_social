import React from "react";
import Sidebar from "@/components/layout/Sidebar";
import { MobileNavigation } from "@/components/MobileNavigation";
import { SocialContainer } from "@/components/layout/SocialContainer";

export default function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <div className="max-w-300! min-w-0!  mx-auto min-h-svh flex flex-row w-full">
        <Sidebar />
        <SocialContainer>{children}</SocialContainer>
      </div>
      <MobileNavigation />
    </div>
  );
}
