"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function ProfileHeaderSkeleton() {
  return (
    <div className="flex flex-col">
      <Skeleton className="w-full h-[9.375rem] sm:h-[12.5rem]" />
      <div className="px-4">
        <div className="flex items-end justify-between -mt-[4rem] mb-[0.75rem]">
          <Skeleton className="w-[8rem] h-[8rem] rounded-full border-[0.25rem] border-bg-primary" />
          <Skeleton className="w-[6.5rem] h-[2.375rem] rounded-full" />
        </div>
        <div className="flex flex-col gap-[0.5rem] mt-[0.25rem]">
          <Skeleton className="h-[1.5rem] w-[40%] rounded-[0.25rem]" />
          <Skeleton className="h-[1rem] w-[25%] rounded-[0.25rem]" />
        </div>
        <div className="mt-[0.75rem] flex flex-col gap-[0.25rem]">
          <Skeleton className="h-[1rem] w-full rounded-[0.25rem]" />
          <Skeleton className="h-[1rem] w-[75%] rounded-[0.25rem]" />
        </div>
        <div className="flex gap-[0.75rem] mt-[0.75rem]">
          <Skeleton className="h-[1rem] w-[10rem] rounded-[0.25rem]" />
          <Skeleton className="h-[1rem] w-[8rem] rounded-[0.25rem]" />
        </div>
        <div className="flex gap-[1.25rem] mt-[0.75rem]">
          <Skeleton className="h-[1rem] w-[5rem] rounded-[0.25rem]" />
          <Skeleton className="h-[1rem] w-[5rem] rounded-[0.25rem]" />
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
          className="flex gap-[0.75rem] p-[1rem] border-b border-border"
        >
          <Skeleton className="w-[2.5rem] h-[2.5rem] rounded-full shrink-0" />
          <div className="flex flex-col gap-[0.5rem] flex-1">
            <Skeleton className="h-[0.875rem] w-[55%] rounded-[0.25rem]" />
            <div className="flex flex-col gap-[0.25rem]">
              <Skeleton className="h-[0.875rem] w-full rounded-[0.25rem]" />
              <Skeleton className="h-[0.875rem] w-[75%] rounded-[0.25rem]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
