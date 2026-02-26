"use client";
import SidebarItem from "./SidebarItem";
import {
  HomeIcon,
  UserIcon,
  GlobeAltIcon,
  BookmarkIcon,
  SparklesIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline";
import Logo from "../common/logo";

export default function Sidebar() {
  return (
    <div className="w-53 flex-col shrink-0 fixed h-screen pb-2 lg:flex justify-between hidden border-e border-border">
      <div className="fixed bottom-0 top-0 w-53  flex flex-col">
        <div className="px-4 pl-2 pt-2">
          <Logo />
        </div>

        <div className="flex flex-col gap-2 mt-6 px-3 flex-1 overflow-y-auto">
          <SidebarItem
            variant="secondary"
            href="/social"
            icon={<HomeIcon className=" size-5 text-foreground" />}
          >
            Home
          </SidebarItem>
          <SidebarItem
            href="/social/profile"
            icon={<UserIcon className=" size-5 text-foreground" />}
          >
            Profile
          </SidebarItem>
          <SidebarItem
            href="/social/explore"
            icon={<GlobeAltIcon className=" size-5 text-foreground" />}
          >
            Explore
          </SidebarItem>
          <SidebarItem
            href="/social/bookmarks"
            icon={<BookmarkIcon className=" size-5 text-foreground" />}
          >
            Bookmarks
          </SidebarItem>
          <SidebarItem
            href="/studio"
            icon={<SparklesIcon className=" size-5 text-foreground" />}
          >
            Creator Studio
          </SidebarItem>
          <SidebarItem
            href="/social/settings"
            icon={<Cog6ToothIcon className=" size-5 text-foreground" />}
          >
            Settings
          </SidebarItem>
          <SidebarItem
            href="/social/help"
            icon={
              <QuestionMarkCircleIcon className=" size-5 text-foreground" />
            }
          >
            Help Center
          </SidebarItem>
        </div>

        <div className="px-3 pb-4 mt-auto">
          <SidebarItem
            href="/logout"
            icon={
              <ArrowRightOnRectangleIcon className=" size-5 text-foreground" />
            }
          >
            Log Out
          </SidebarItem>
        </div>
      </div>
    </div>
  );
}
