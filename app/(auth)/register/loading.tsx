import { Skeleton } from "@/components/ui/skeleton";

export default function SignUpPageSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex justify-center">
        <Skeleton className="h-8 w-32" />
      </div>
      <div className="flex flex-col gap-2 items-center">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-4 w-64" />
      </div>

      <div className="flex flex-col gap-3 w-full">
        <Skeleton className="h-11 w-full rounded-lg" />
        <div className="relative">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-sm" />
        </div>

        <div className="relative">
          <Skeleton className="h-11 w-full rounded-lg" />
          <Skeleton className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 rounded-sm" />
        </div>
        <div className="flex gap-3 items-start">
          <Skeleton className="h-4 w-4 mt-1 rounded-sm" />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-5/6" />
            <Skeleton className="h-3 w-4/6" />
          </div>
        </div>

        <Skeleton className="h-11 w-full rounded-lg" />
      </div>

      <div className="flex flex-col gap-2 items-center">
        <Skeleton className="h-4 w-52" />
      </div>
    </div>
  );
}
