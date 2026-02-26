import React from "react";
import Sidebar from "@/components/layout/Sidebar";
import { MobileNavigation } from "@/components/MobileNavigation";

export default function layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className=" max-w-300  mx-auto min-h-screen flex flex-row w-full">
        <Sidebar />
        <div className=" md:ml-53 border! border-border! flex-1 min-h-screen flex flex-row">
          {children}
        </div>
        <MobileNavigation />
      </div>
    </div>
  );
}
