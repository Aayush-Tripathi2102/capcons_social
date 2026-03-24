"use client"
import { ModeToggle } from "@/components/mode-toggle";
import { VerifiedBadge } from "@/components/posts/CapconsPost";
import { Skeleton } from "@/components/ui/skeleton";
import { Profile, useProfileContext } from "@/features/profile";
import { ArrowLeft } from "lucide-react";


function CircleProfileData() {
  const { data: userData, isLoading } = useProfileContext();


  if (isLoading) {
    return <Skeleton className="w-full h-37.5 sm:h-50" />;
  }

  return (
    <>
      <span className="flex items-center gap-1">
        <h1 className="text-base font-medium">{userData?.name}</h1>
        <VerifiedBadge />
      </span>
      <p className="text-sm text-muted-foreground">@{userData?.slug}</p>
    </>
  );
}


export default function CircleHeader() {
  return (
    <div className="sticky top-0 z-12 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 ">
      <div className="flex justify-end px-4 h-15.5! py-3">
        <ModeToggle />
      </div>
      <div className="flex items-center justify-start border-t gap-4 px-4 py-3">
        <ArrowLeft className="size-5 cursor-pointer" />
        <div>
            <CircleProfileData/>
        </div>
      </div>
    </div>
  );
}
