"use client";
import React from "react";
import { SearchIcon, UserIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import OnboardingChecklist from "@/components/common/onBoarding";
import TrendingCourses from "@/components/common/TrendingCourses";
import { localStorageService } from "@/lib/localStorage";
import ReferCard from "@/components/common/ReferCard";
import { useGetProfile } from "@/hooks/api";
import { Skeleton } from "@/components/ui/skeleton";

const STEPS = [
  { id: "photo", href: "/social/profile/photo", label: "Add profile photo" },
  { id: "post", href: "/social", label: "Create your first post" },
  { id: "circles", href: "/social/circles", label: "Follow 5 circles" },
  { id: "email", href: "/verify", label: "Verify your email" },
];

function SidebarChecklistSkeleton() {
  return (
    <div className="rounded-2xl border border-zinc-300 p-4 dark:border-border">
      <Skeleton className="aspect-[1.5/1] w-full rounded-xl" />
      <div className="mt-4 flex items-center justify-between">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-4 w-8" />
      </div>
      <Skeleton className="mt-3 h-1 w-full rounded-full" />
      <div className="mt-4 space-y-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-2 rounded-[0.625rem] px-2.5 py-2"
          >
            <Skeleton className="h-4 w-4 rounded-full" />
            <Skeleton className="h-3 flex-1 rounded-full" />
            <Skeleton className="h-3 w-3 rounded-full" />
          </div>
        ))}
      </div>
      <Skeleton className="mt-4 h-10 w-full rounded-[0.625rem]" />
    </div>
  );
}

export function HomeSidebar() {
  const { data: profileData, isPending: isProfilePending } = useGetProfile();
  const [hasMounted, setHasMounted] = React.useState(false);
  const [isVerified, setIsVerified] = React.useState(false);

  React.useEffect(() => {
    setHasMounted(true);
    setIsVerified(Boolean(localStorageService.getActiveUserIsVerified()));
  }, []);

  const isProfilePhoto = !!profileData?.profile_picture;
  const isCircleCount = (profileData?.circle_count ?? 0) >= 5;
  const isPostCount = (profileData?.post_count ?? 0) >= 1;
  const isChecklistReady = hasMounted && !isProfilePending;

  const completedStepIds = React.useMemo(() => {
    if (!isChecklistReady) return [];

    const ids: string[] = [];
    if (isProfilePhoto) ids.push("photo");
    if (isPostCount) ids.push("post");
    if (isCircleCount) ids.push("circles");
    if (isVerified) ids.push("email");
    return ids;
  }, [
    isChecklistReady,
    isProfilePhoto,
    isPostCount,
    isCircleCount,
    isVerified,
  ]);

  return (
    <div className="fixed inset-y-0 w-100 overflow-x-clip border-x! border-border!">
      <div className=" border-b! border-border! bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 px-3 py-3 h-15 flex gap-2">
        <InputGroup className={"border! shadow-none border-border!"}>
          <InputGroupInput
            aria-label="Search"
            placeholder="Search"
            type="search"
          />
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>

        <Link href="/social/profile">
          <Button
            aria-label="Profile"
            size="icon"
            variant="outline"
            className="shadow-none border! border-border! h-full!"
          >
            <UserIcon aria-hidden="true" />
          </Button>
        </Link>

        {/* <WorkspaceSwitcher /> */}
      </div>
      <div className="h-[calc(100vh-3.75rem)] min-h-0 space-y-6 overflow-y-auto p-4 pb-25 scrollbar-hidden lg:pb-10">
        {isChecklistReady ? (
          <OnboardingChecklist
            steps={STEPS}
            defaultCompletedIds={completedStepIds}
          />
        ) : (
          <SidebarChecklistSkeleton />
        )}
        <TrendingCourses />
        <ReferCard />
      </div>
    </div>
  );
}
