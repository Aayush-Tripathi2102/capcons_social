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
} from "@heroicons/react/24/outline";
import { MdLogout } from "react-icons/md";
import Logo from "../common/logo";
import { useLogout } from "@/hooks/api";
import { useRouter } from "next/navigation";

export default function Sidebar() {
  const router = useRouter();
  const { mutateAsync: logout } = useLogout();
  const handleLogout = async () => {
    logout(undefined, {
      onSuccess: () => {
        router.replace("/login");
        router.refresh();
      },
    });
    const res = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Logout failed");
    }
  };
  return (
    <div className="hidden lg:flex w-53 shrink-0 fixed h-screen pb-2 justify-between border-e border-border">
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
            variant="secondary"
            href="/social/profile"
            icon={<UserIcon className=" size-5 text-foreground" />}
          >
            Profile
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/explore"
            icon={<GlobeAltIcon className=" size-5 text-foreground" />}
          >
            Explore
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/bookmarks"
            icon={<BookmarkIcon className=" size-5 text-foreground" />}
          >
            Bookmarks
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/studio"
            icon={<SparklesIcon className=" size-5 text-foreground" />}
          >
            Creator Studio
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/settings"
            icon={<Cog6ToothIcon className=" size-5 text-foreground" />}
          >
            Settings
          </SidebarItem>
          <SidebarItem
            variant="secondary"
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
            variant="secondary"
            icon={<MdLogout className=" size-5 text-foreground" />}
            onClick={handleLogout}
          >
            Log Out
          </SidebarItem>
        </div>
      </div>
    </div>
  );
}
