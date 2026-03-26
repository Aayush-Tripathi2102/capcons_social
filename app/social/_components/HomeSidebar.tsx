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
import { WorkspaceSwitcher } from "@/components/teamSwitcher";

const STEPS = [
  { id: "photo", href: "/social/profile/photo", label: "Add profile photo" },
  { id: "post", href: "/social", label: "Create your first post" },
  { id: "circles", href: "/social/circles", label: "Follow 5 circles" },
  { id: "email", href: "/verify", label: "Verify your email" },
];

export function HomeSidebar() {
  const { data: profileData } = useGetProfile();
  const isProfilePhoto = !!profileData?.profile_picture;
  const isCircleCount = (profileData?.circle_count ?? 0) >= 5;
  const isPostCount = (profileData?.post_count ?? 0) >= 1;
  const isVerified = Boolean(localStorageService.getActiveUserIsVerified());

  const completedStepIds = React.useMemo(() => {
    const ids: string[] = [];
    if (isProfilePhoto) ids.push("photo");
    if (isPostCount) ids.push("post");
    if (isCircleCount) ids.push("circles");
    if (isVerified) ids.push("email");
    return ids;
  }, [isProfilePhoto, isPostCount, isCircleCount, isVerified]);

  return (
    <div className=" h-full w-100 fixed top-0 bottom-0 overflow-x-clip border-x! border-border!">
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
      <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-3rem)] pb-25 lg:pb-10 scrollbar-hidden">
        <OnboardingChecklist
          steps={STEPS}
          defaultCompletedIds={completedStepIds}
        />
        <TrendingCourses />
        <ReferCard />
      </div>
    </div>
  );
}
