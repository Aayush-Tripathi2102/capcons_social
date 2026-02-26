import { Skeleton } from "@/components/ui/skeleton";

export default function GenderSelectSkeleton() {
  return (
    <div className="flex min-h-screen flex-col items-start justify-center px-16 py-12">
      <div className="mb-8 flex flex-col gap-2">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      <div className="flex w-full flex-col gap-10">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="sm:w-52 rounded-xl border border-border p-4"
            >
              <div className="flex flex-col gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />

                <div className="flex flex-col gap-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-5/6" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}
