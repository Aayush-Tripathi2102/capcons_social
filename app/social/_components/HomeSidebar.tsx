"use client";
import React, { useState } from "react";
import { SearchIcon, UserIcon, X } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import SidebarScreen from "./SidebarScreen";
import HomeSidebarPage from "./HomeSidebarPage";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import UserCircleList from "./UserCircleList";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { generateFallback } from "@/lib/utils";
import { useCircleSwitch } from "./hooks/useCircleSwitch";

function HomeSidebarComp() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const openParam = searchParams.get("open");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCircleOpen, setIsCircleOpen] = useState(
    openParam === "true" || false,
  );
  const { activeCircle } = useCircleSwitch();

  const router = useRouter();
  return (
    <div className="fixed inset-y-0 min-w-90 lg:w-90 overflow-x-clip border-x! border-border!">
      <div className=" border-b! border-border! bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 px-3 py-2 h-12 flex gap-2">
        <InputGroup
          className={"border! shadow-none border-border! cursor-pointer"}
        >
          <InputGroupInput
            aria-label="Search"
            placeholder="Search"
            type="search"
            readOnly
            onClick={() => {
              router.push("/social/explore");
            }}
          />
          <InputGroupAddon>
            <SearchIcon aria-hidden="true" />
          </InputGroupAddon>
        </InputGroup>
        <Button
          aria-label="Workspaces"
          size="icon"
          variant={isCircleOpen ? "secondary" : "outline"}
          className="shadow-none border! border-border! h-full! shrink-0"
          onClick={() => {
            setIsCircleOpen(!isCircleOpen);
            if (!isCircleOpen) {
              setIsSidebarOpen(false);
            }
            if (searchParams.has("open")) {
              const params = new URLSearchParams(searchParams.toString());
              params.delete("open");
              const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
              router.replace(newUrl, { scroll: false });
            }
          }}
        >
          {isCircleOpen ? (
            <X aria-hidden="true" />
          ) : (
            <Avatar className="size-7 rounded-md">
              <AvatarImage
                src={
                  activeCircle?.circleData?.profile.logo_url ||
                  generateFallback(activeCircle?.role_name || "W")
                }
                alt=""
              />
              <AvatarFallback className="rounded-md bg-black/20 text-white">
                {"W"}
              </AvatarFallback>
            </Avatar>
          )}
        </Button>

        <Button
          aria-label="Profile"
          size="icon"
          variant={isSidebarOpen ? "secondary" : "outline"}
          className="shadow-none border! border-border! h-full! shrink-0"
          onClick={() => {
            setIsSidebarOpen(!isSidebarOpen);
            if (!isSidebarOpen) setIsCircleOpen(false);
          }}
        >
          {isSidebarOpen ? (
            <X aria-hidden="true" />
          ) : (
            <UserIcon aria-hidden="true" />
          )}
        </Button>
      </div>
      <div className="h-[calc(100vh-3.75rem)] min-h-0 space-y-6 overflow-y-auto p-4 pb-25 scrollbar-hidden lg:pb-10">
        {isSidebarOpen ? (
          <SidebarScreen />
        ) : isCircleOpen ? (
          <UserCircleList />
        ) : (
          <HomeSidebarPage />
        )}
      </div>
    </div>
  );
}

export const HomeSidebar = React.memo(HomeSidebarComp);
