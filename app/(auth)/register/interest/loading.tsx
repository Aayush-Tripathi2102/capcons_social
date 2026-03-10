import { Skeleton } from "@/components/ui/skeleton";
import React from "react";

export default function InterestPageSkeleton() {
    return (
      <div className="grid grid-cols-1 max-w-sm w-full gap-6">
        <div className="flex justify-center">
          <Skeleton className="h-6 w-28 rounded-md" />
        </div>

        <div className="flex flex-col items-center gap-2">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-3 w-64" />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-center">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-3 w-10" />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {Array.from({ length: 18 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-8 rounded-full"
                style={{ width: `${70 + (i % 5) * 18}px` }}
              />
            ))}
          </div>
        </div>
        <Skeleton className="h-10 w-full rounded-md" />
      </div>
    );
}