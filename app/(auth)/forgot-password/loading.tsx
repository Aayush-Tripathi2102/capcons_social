import { Skeleton } from "@/components/ui/skeleton";

export default function ForgotPasswordSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-2 items-center">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>

      <div className="flex flex-col gap-3 w-full">
        <Skeleton className="h-12 w-full rounded-lg" />

        <Skeleton className="h-11 w-full rounded-lg" />
      </div>

      <div className="flex flex-col gap-2 items-center">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-52" />
      </div>
    </div>
  );
}
