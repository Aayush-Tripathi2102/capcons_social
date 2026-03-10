import { Skeleton } from "@/components/ui/skeleton";

export default function VerifyOtpSkeleton() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6 px-6 py-8">
      <div className="flex flex-col gap-2 items-center">
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="flex flex-col gap-4">
        <div className="flex w-full">
          {[0, 1, 2, 3].map((_, idx) => (
            <div key={idx} className="grid grid-cols-2 flex-1">
              <Skeleton className="h-12 w-12 mx-auto rounded-lg" />

              {idx !== 3 && (
                <div className="flex items-center justify-center">
                  <Skeleton className="h-2 w-2 rounded-full" />
                </div>
              )}
            </div>
          ))}
        </div>

        <Skeleton className="h-11 w-full rounded-lg" />
      </div>

      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-12" />
      </div>
    </div>
  );
}
