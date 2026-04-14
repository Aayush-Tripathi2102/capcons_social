"use client";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "./Profile.context";
import { localStorageService } from "@/lib/localStorage";
import { VerificationBadge } from "@/components/feed/components/VerificationBadge";

export function ProfileIdentity() {
  const { data: userData, isLoading, type } = useProfileContext();
  const user = userData;
  const isVerified = Boolean(localStorageService.getActiveUserIsVerified());

  if (isLoading) {
    return (
      <div className="flex flex-col gap-2 mt-1">
        <Skeleton className="h-6 w-[40%] rounded-lg" />
        <Skeleton className="h-4 w-[25%] rounded-lg" />
      </div>
    );
  }

  return (
    <div className="mt-1 select-none">
      <div className="flex items-center gap-1.5 flex-wrap">
        <h1 className="text-sm sm:text-base font-semibold leading-6">
          {user?.name}
        </h1>
        {isVerified && <VerificationBadge />}
        {user?.genre && type==="circle" && <Badge variant={"secondary"} className="bg-primary/20 rounded-full p-2! ml-2 text-primary">
          {user?.genre}
        </Badge>}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs sm:text-sm text-primary">
          @{user?.slug}
        </span>
      </div>
    </div>
  );
}
