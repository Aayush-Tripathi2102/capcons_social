"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { SidebarChecklistSkeleton } from "./SidebarChecklistSkeleton";
import { TrendingCoursesLoader } from "./TrendingCoursesLoader";
import { ReferCardLoader } from "./ReferCardLoader";
import EditorLoader from "./EditorLoader";

/** Same layout as `app/social/loading.tsx` — shared for Suspense fallbacks on the client. */
export function SocialPageLoader() {
  return (
    <div className="flex scrollbar-hidden w-full">
      <div className="bg-card max-w-150! w-full pb-20 h-svh relative overflow-y-auto! scrollbar-hidden">
        <div className="h-12 bg-background border-b border-border w-full justify-between flex items-center px-4 md:px-6 sticky top-0 left-0 z-10">
          <Skeleton className="h-6 w-15" />
          <div className="gap-2 hidden md:flex items-center">
            <Skeleton className="h-6 w-20" />
            <Skeleton className="h-6 w-20" />
          </div>
          <div className="flex gap-4 items-center">
            <Skeleton className="size-8" />
            <Skeleton className="size-8" />
            <Skeleton className="size-8" />
          </div>
        </div>

        <EditorLoader />

        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="p-4 md:p-6 border-b border-border flex gap-4">
            <Skeleton className="size-10 rounded-full shrink-0" />
            <div className="flex-1 space-y-4 pt-1">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-28" />
                <Skeleton className="h-4 w-16" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-4/6" />
              </div>
              {i % 2 === 0 && <Skeleton className="h-64 w-full rounded-2xl" />}
              <div className="flex gap-6 pt-2">
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-5 w-12" />
                <Skeleton className="h-5 w-12" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="min-w-90 lg:w-90 border-border border hidden md:block shrink-0 float-right h-screen relative overflow-y-auto! scrollbar-hidden">
        <div className="flex w-full items-center justify-between mb-4 gap-4 border-b py-[.42rem] px-4 bg-background sticky top-0 left-0 z-10">
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-9 rounded-md" />
        </div>
        <div className="px-4 flex flex-col h-fit pb-18 lg:pb-8 gap-6">
          <SidebarChecklistSkeleton />
          <TrendingCoursesLoader />
          <ReferCardLoader />
        </div>
      </div>
    </div>
  );
}
