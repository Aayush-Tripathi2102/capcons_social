import { Skeleton } from "@/components/ui/skeleton";
import { SidebarChecklistSkeleton } from "./_components/SidebarChecklistSkeleton";
import { TrendingCoursesLoader } from "./_components/TrendingCoursesLoader";
import { ReferCardLoader } from "./_components/ReferCardLoader";
import EditorLoader from "./_components/EditorLoader";

export default function Loading() {
  return (
    <div className="flex">
      <div className="bg-card w-150! pb-20 min-h-svh">
        <div className="h-15.5 border-b border-border w-full justify-between flex items-center px-4 md:px-6">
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

        {/* <div className="p-4 border-b border-border flex gap-4">
          <Skeleton className="size-10 rounded-full shrink-0" />
          <div className="flex-1 space-y-3 pt-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <div className="flex justify-between items-center pt-4">
              <div className="flex gap-3">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="size-8 rounded-full" />
              </div>
              <Skeleton className="h-9 w-20 rounded-full" />
            </div>
          </div>
        </div> */}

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

      <div className="w-90 border-border border hidden md:block shrink-0 float-right h-screen">
        <div className="flex w-full items-center justify-between mb-4 gap-4 border-b py-3.5 px-4">
          <Skeleton className="h-8 w-full rounded-md" />
          <Skeleton className="h-8 w-9 rounded-md" />
        </div>
        <div className="px-4 flex flex-col gap-6 ">
          <SidebarChecklistSkeleton />
          <TrendingCoursesLoader />
          <ReferCardLoader />
          {/* <div className="bg-muted/30 rounded-2xl p-4 border border-border">
            <Skeleton className="h-6 w-32 mb-4" />
            <div className="space-y-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-10 rounded-full shrink-0" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-16" />
                    </div>
                  </div>
                  <Skeleton className="h-8 w-16 rounded-full" />
                </div>
              ))}
            </div>
          </div> */}
        </div>
      </div>
    </div>
  );
}
