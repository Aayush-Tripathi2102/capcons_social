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

const STEPS = [
  { id: "photo", label: "Add profile photo" },
  { id: "post", label: "Create your first post" },
  { id: "circles", label: "Follow 5 circles" },
  { id: "email", label: "Verify your email" },
];

export function HomeSidebar() {
  console.log(localStorageService.getActiveUserId());
  return (
    <div className=" h-full w-100 fixed top-0 bottom-0 overflow-x-clip border-x! border-border!">
      <div className=" border-b! border-border! bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 p-3 py-[0.90625rem] flex gap-2">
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
            className="shadow-none border! border-border!"
          >
            <UserIcon aria-hidden="true" />
          </Button>
        </Link>
      </div>
      <div className="p-4 space-y-6 overflow-y-auto h-[calc(100vh-3rem)] pb-10 scrollbar-hidden">
        <OnboardingChecklist
          steps={STEPS}
          defaultCompletedIds={["photo"]}
          onCtaClick={(ids) => console.log("CTA clicked, done:", ids)}
          onDismiss={() => console.log("dismissed")}
          onAllComplete={() => console.log("all complete")}
        />
        <TrendingCourses />
        <ReferCard />
      </div>
    </div>
  );
}
