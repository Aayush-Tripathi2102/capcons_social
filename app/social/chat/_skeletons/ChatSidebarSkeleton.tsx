import { Skeleton } from "@/components/ui/skeleton";
import React from "react";
import ChatListSkeleton from "./ChatListSkeleton";

export default function ChatSidebarSkeleton({hasTabs = true}: {hasTabs?: boolean}) {
  return (
    <div className="pt-4 flex flex-col h-full gap-2 w-full max-w-90 border-r">
      <div className="flex items-center justify-between shrink-0 px-2">
        <Skeleton className="h-6 w-32"></Skeleton>
        <Skeleton className="rounded-full size-8" />
      </div>

      <div className="shrink-0 px-2">
        <Skeleton className="h-7 w-full"></Skeleton>
      </div>

      <div className="flex flex-col flex-1 min-h-0 gap-2 px-2">
        {hasTabs && <div className="flex items-center gap-2 bg-muted p-2 rounded-lg">
          <Skeleton className="w-full h-5"></Skeleton>
          <Skeleton className="w-full h-5"></Skeleton>
        </div>}

        <div className="flex-1 min-h-0 overflow-y-auto scrollbar-hidden border-t">
          <div className="flex h-full min-h-0 flex-col gap-1.5 mt-2">
            {[...Array(10)].map((_, i) => (
                <ChatListSkeleton key={i}/>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
