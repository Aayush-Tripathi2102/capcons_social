"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function ProfileHeaderSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="w-full h-37.5 sm:h-50" />
      <div className="px-4">
        <div className="flex items-end justify-between -mt-16 mb-3">
          <Skeleton className="w-32 h-32 rounded-full border-[0.1rem] border-border" />
          <Skeleton className="w-26 h-9.5 rounded-full" />
        </div>
        <div className="flex flex-col gap-2 mt-1">
          <Skeleton className="h-6 w-[40%] rounded-lg" />
          <Skeleton className="h-4 w-[25%] rounded-lg" />
        </div>
        <div className="mt-3 flex flex-col gap-1">
          <Skeleton className="h-4 w-full rounded-lg" />
          <Skeleton className="h-4 w-[75%] rounded-lg" />
        </div>
        <div className="flex gap-3 mt-3">
          <Skeleton className="h-4 w-40 rounded-lg" />
          <Skeleton className="h-4 w-32 rounded-lg" />
        </div>
        <div className="flex gap-5 mt-3">
          <Skeleton className="h-4 w-20 rounded-lg" />
          <Skeleton className="h-4 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function ProfileFeedSkeleton() {
  return (
    <div className="flex flex-col">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="flex gap-3 p-4 border-b border-border"
        >
          <Skeleton className="w-10 h-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton className="h-3.5 w-[55%] rounded-lg" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-3.5 w-full rounded-lg" />
              <Skeleton className="h-3.5 w-[75%] rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
