"use client";

import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProfileContext } from "./Profile.context";

export function ProfileIdentity() {
  const { user, isLoading } = useProfileContext();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-[0.5rem] mt-[0.25rem]">
        <Skeleton className="h-[1.5rem] w-[40%] rounded-[0.25rem]" />
        <Skeleton className="h-[1rem] w-[25%] rounded-[0.25rem]" />
      </div>
    );
  }

  return (
    <div className="mt-[0.25rem] flex flex-col gap-[0.25rem]">
      <div className="flex items-center gap-[0.375rem] flex-wrap">
        <h1 className="text-xl font-bold text-text-primary leading-[1.5rem]">
          {user?.displayName}
        </h1>
        {user?.isVerified && (
          <Badge
            className={cn(
              "p-0 w-[1.125rem] h-[1.125rem] rounded-full border-0 flex items-center justify-center",
              user.verifiedType === "gold"
                ? "bg-verified-gold"
                : "bg-verified-blue",
            )}
            aria-label={`${user.verifiedType} verified`}
          >
            <Check className="w-[0.625rem] h-[0.625rem] text-white" />
          </Badge>
        )}
      </div>

      <div className="flex items-center gap-[0.5rem]">
        <span className="text-[0.9375rem] text-text-secondary">
          @{user?.username}
        </span>
        {user?.followsViewer && (
          <Badge
            variant="secondary"
            className="text-xs h-[1.25rem] px-[0.375rem] font-normal"
          >
            Follows you
          </Badge>
        )}
      </div>
    </div>
  );
}
