"use client";
import React from "react";
import { SearchIcon, UserIcon, X } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Button } from "@/components/ui/button";
import SidebarOptions from "./SidebarOptions";
import { ModeToggle } from "@/components/mode-toggle";
import { useRouter } from "next/navigation";

export function SettingsSidebar() {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const router = useRouter();
  return (
    <div className="fixed inset-y-0 min-w-90 lg:w-90 overflow-x-clip border-x! border-border!">
      <div className=" border-b! border-border! bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 px-3 py-2 h-12 flex gap-2">
        <InputGroup className={"border! shadow-none border-border! cursor-pointer"}>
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

        <ModeToggle />

        {!isSidebarOpen ? (
          <Button
            aria-label="Profile"
            size="icon"
            variant="outline"
            className="shadow-none border! border-border! h-full!"
            onClick={() => setIsSidebarOpen(true)}
          >
            <UserIcon aria-hidden="true" />
          </Button>
        ) : (
          <Button
            aria-label="Profile"
            size="icon"
            variant="outline"
            className="shadow-none border! border-border! h-full!"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X aria-hidden="true" />
          </Button>
        )}

        {/* <WorkspaceSwitcher /> */}
      </div>
      <div className="h-[calc(100vh-3.75rem)] min-h-0 space-y-6 overflow-y-auto p-4 pb-25 scrollbar-hidden lg:pb-10">
         <SidebarOptions />
      </div>
    </div>
  );
}
