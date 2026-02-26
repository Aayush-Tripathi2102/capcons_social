"use client";

import Image from "next/image";
import { Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfileContext } from "./Profile.context";

export function ProfileCover() {
  const { user, isLoading } = useProfileContext();

  if (isLoading) {
    return <Skeleton className="w-full h-[9.375rem] sm:h-[12.5rem]" />;
  }

  return (
    <div
      className="relative w-full h-[9.375rem] sm:h-[12.5rem] bg-bg-secondary overflow-hidden group"
      role="img"
      aria-label={`${user?.displayName}'s cover photo`}
    >
      {user?.coverUrl && (
        <Image
          src={user.coverUrl}
          alt=""
          fill
          className="object-cover"
          priority
          sizes="37.5rem" // next/image sizes hint matches max-width in rem
        />
      )}
      {user?.isOwner && (
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <Button
            size="icon"
            variant="ghost"
            className="rounded-full bg-black/50 hover:bg-black/70 w-[2.5rem] h-[2.5rem]"
            aria-label="Edit cover photo"
          >
            <Camera className="w-[1rem] h-[1rem] text-white" />
          </Button>
        </div>
      )}
    </div>
  );
}
