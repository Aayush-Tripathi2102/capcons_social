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
  ChatBubbleLeftRightIcon,
} from "@heroicons/react/24/outline";
import { MdLogout } from "react-icons/md";
import Logo from "../common/logo";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/api";
import { Loader2 } from "lucide-react";
import { LeftSideBarCard } from "./LeftSideBarCard";

export default function Sidebar() {
  const pathname = usePathname();
  const isChatPage = pathname?.startsWith("/social/chat");
  const { mutate: logout, isPending } = useLogout();
  const handleLogout = async () => {
    logout();
  };
  return (
    <div
      className={cn(
        "hidden lg:flex fixed h-screen pb-2 justify-between border-r! border-border z-50",
        "transition-[width] duration-300 ease-in-out",
        isChatPage ? "w-20" : "w-60",
      )}
    >
      <div
        className={cn(
          "fixed bottom-0 top-0 flex flex-col",
          "transition-[width] duration-300 ease-in-out",
          isChatPage ? "w-20" : "w-60",
        )}
      >
        <div
          className={cn(
            "px-4 pt-2 transition-[padding] duration-300 ease-in-out",
            isChatPage ? "pl-4" : "pl-2",
          )}
        >
          <Logo hideText={isChatPage} />
        </div>

        <div className="flex flex-col gap-2 mt-6 px-3 flex-1 overflow-y-auto overflow-x-hidden">
          <SidebarItem
            variant="secondary"
            href="/social"
            icon={<HomeIcon className=" size-5 text-foreground stroke-2!" />}
            isCompressed={isChatPage}
          >
            Home
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/profile"
            icon={<UserIcon className=" size-5 text-foreground stroke-2" />}
            isCompressed={isChatPage}
          >
            Profile
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/chat"
            icon={
              <ChatBubbleLeftRightIcon className=" size-5 text-foreground stroke-2" />
            }
            isCompressed={isChatPage}
          >
            Chat
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/explore"
            icon={<GlobeAltIcon className=" size-5 text-foreground stroke-2" />}
            isCompressed={isChatPage}
          >
            Explore
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/bookmarks"
            icon={<BookmarkIcon className=" size-5 text-foreground stroke-2" />}
            isCompressed={isChatPage}
          >
            Bookmarks
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/studio"
            icon={<SparklesIcon className=" size-5 text-foreground stroke-2" />}
            isCompressed={isChatPage}
          >
            Creator Studio
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/settings"
            icon={<Cog6ToothIcon className=" size-5 text-foreground stroke-2" />}
            isCompressed={isChatPage}
          >
            Settings
          </SidebarItem>
          <SidebarItem
            variant="secondary"
            href="/social/help"
            icon={
              <QuestionMarkCircleIcon className=" size-5 text-foreground stroke-2" />
            }
            isCompressed={isChatPage}
          >
            Help Center
          </SidebarItem>
        </div>

        <div className="px-3 pb-4 mt-auto space-y-2 overflow-hidden">
          <div
            className={cn(
              "grid transition-[grid-template-rows,opacity] duration-400 ease-in-out",
              isChatPage
                ? "grid-rows-[0fr] opacity-0"
                : "grid-rows-[1fr] opacity-100",
            )}
          >
            <div className="overflow-hidden">
              <LeftSideBarCard />
            </div>
          </div>
          {!isPending ? (
            <SidebarItem
              variant="default"
              icon={<MdLogout className=" size-5 text-foreground" />}
              onClick={handleLogout}
              isCompressed={isChatPage}
            >
              Log Out
            </SidebarItem>
          ) : (
            <>
              <SidebarItem
                variant="default"
                icon={
                  <Loader2 className=" size-5 text-foreground animate-spin" />
                }
                onClick={handleLogout}
                disabled
                isCompressed={isChatPage}
              >
                Log Out
              </SidebarItem>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
