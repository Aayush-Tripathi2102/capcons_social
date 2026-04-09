import { Skeleton } from "@/components/ui/skeleton";

export default function PostLoader() {
  return (
    <div className="border-b border-border bg-card w-full p-4">
      {/* Body: avatar + content */}
      <div className="flex gap-3">
        {/* Avatar */}
        <Skeleton className="size-10 shrink-0 rounded-full" />

        <div className="min-w-0 flex-1 space-y-2">
          {/* Header: name · handle · time */}
          <div className="flex items-center gap-2">
            <Skeleton className="h-3.5 w-24 rounded-full" />
            <Skeleton className="h-3 w-16 rounded-full" />
            <Skeleton className="h-3 w-10 rounded-full" />
          </div>

          {/* Content lines */}
          <Skeleton className="h-3.5 w-full rounded-full" />
          <Skeleton className="h-3.5 w-5/6 rounded-full" />
          <Skeleton className="h-3.5 w-3/4 rounded-full" />

          <div className="my-2">
            <Skeleton className="h-64! w-full! rounded-2xl" />
          </div>
          {/* Engagement bar */}
          <div className="mt-3 flex items-center gap-6">
            <Skeleton className="h-4 w-8 rounded-full" />
            <Skeleton className="h-4 w-8 rounded-full" />
            <Skeleton className="h-4 w-8 rounded-full" />
            <Skeleton className="h-4 w-8 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
}
