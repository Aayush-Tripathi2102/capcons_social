"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";
import { localStorageService } from "@/lib/localStorage";
import { VerifiedBadge } from "@/components/posts/CapconsPost";

export function ProfileIdentity() {
  const { data: userData, isLoading } = useProfileContext();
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
    <div className="mt-1 flex flex-col gap-1">
      <div className="flex items-center gap-1.5 flex-wrap">
        <h1 className="text-lg font-medium text-text-primary leading-6 ">
          {user?.name}
        </h1>
        {isVerified && <VerifiedBadge />}
        {user?.genre && <Badge variant={"secondary"} className="bg-primary/70 text-white">
          {user?.genre}
        </Badge>}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-[0.9375rem] text-text-secondary">
          @{user?.slug}
        </span>
      </div>
    </div>
  );
}
