import { Skeleton } from "@/components/ui/skeleton";

export function HashtagSkeleton({ count = 5 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex items-center justify-between gap-4"
        >
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-4 w-24 rounded-md" />
            <Skeleton className="h-3 w-16 rounded-md" />
          </div>
          <Skeleton className="size-4 rounded-full" />
        </div>
      ))}
    </>
  );
}
