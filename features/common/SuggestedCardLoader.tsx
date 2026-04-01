import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function SuggestedCardLoader() {
  return (
    <div className="py-6 space-y-4">
      <div className="px-6">
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex gap-0 w-full flex-nowrap overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="px-6 py-2 flex items-center flex-col justify-center gap-4 shrink-0"
          >
            <Skeleton className="size-14 rounded-full" />
            <div className="flex items-center flex-col gap-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-6 sm:h-7 w-16 sm:w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
