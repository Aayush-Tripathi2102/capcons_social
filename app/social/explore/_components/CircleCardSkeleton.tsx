import { Skeleton } from "@/components/ui/skeleton";

export function CircleCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex gap-2 w-full justify-between items-start">
          <div className="flex items-start gap-2">
            <Skeleton className="size-10 rounded-full shrink-0" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-3 w-20 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-6 w-24 rounded-md" />
        </div>
      ))}
    </>
  );
}
