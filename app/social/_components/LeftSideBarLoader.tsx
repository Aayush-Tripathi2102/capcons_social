import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import Logo from "@/components/common/logo";

export function LeftSideBarLoader() {
  return (
    <div className="hidden lg:flex fixed h-screen pb-2 justify-between border-r! border-border z-50 w-53 bg-background">
      <div className="fixed bottom-0 top-0 flex flex-col w-53">
        <div className="px-4 pt-2 pl-2 mt-4">
          <Skeleton className="h-8 w-40" />
        </div>

        <div className="flex flex-col gap-4 mt-8 px-3 flex-1 overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-6 w-full rounded-md" />
          ))}
        </div>

        <div className="px-3 pb-4 mt-auto">
          <div className="flex items-center gap-3 p-3">
            <Skeleton className="size-5 rounded-md shrink-0" />
            <Skeleton className="h-4 w-20 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}
