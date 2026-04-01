import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ProfileFeedSkeleton } from "@/features/profile/skeletons";

export default function ProfileTabLoader() {
  return (
    <div className="w-full min-w-0 gap-0 p-0">
      <div className="sticky top-0 z-10 flex w-full min-w-0 p-0 justify-start overflow-hidden border-b border-border rounded-none backdrop-blur-sm bg-background">
        <div className="w-full min-w-0 max-w-full overflow-x-auto overflow-y-hidden scrollbar-hidden">
          <div className="inline-flex h-15 rounded-none min-w-max flex-nowrap items-center gap-6 py-0 px-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-16" />
            ))}
          </div>
        </div>
      </div>
      <ProfileFeedSkeleton />
    </div>
  );
}
