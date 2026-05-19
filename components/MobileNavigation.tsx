"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Drawer } from "vaul";

import { cn, generateFallback } from "@/lib/utils";
import { HouseIcon } from "@/lib/icons/HomeIcon";

import {
  MagnifyingGlassIcon,
  UserIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";

import UserCircleList from "@/app/social/_components/UserCircleList"; 
import { useCircleSwitch } from "@/app/social/_components/hooks/useCircleSwitch";

type IconComponentType = React.ElementType<{ className?: string }>;

export interface MenuDockItem {
  label: string;
  icon?: IconComponentType;
  href?: string;
  type?: "link" | "profiles";
}

const navItems: MenuDockItem[] = [
  { label: "Home", icon: HouseIcon, href: "/social" },
  {
    label: "Search",
    icon: MagnifyingGlassIcon,
    href: "/social/explore",
  },
  { label: "Switch", type: "profiles" },
  {
    label: "Bookmarks",
    icon: BookmarkIcon,
    href: "/social/bookmarks",
  },
  {
    label: "Profile",
    icon: UserIcon,
    href: "/social/profile",
  },
];

export const MobileNavigation = () => {
  const pathname = usePathname();

  const { activeCircle } = useCircleSwitch();

  return (
    <nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-[999] justify-between safe-area-bottom lg:hidden",
      )}
      style={{
        willChange: "transform",
        transform: "translateZ(0)",
      }}
    >
      <div className="mx-auto grid h-14 grid-cols-5 border-t border-border bg-background/80 shadow-sm backdrop-blur-md">
        {navItems.map((item) => {
          const isActive =
            item.href && pathname === item.href;

          if (item.type === "profiles") {
            return (
              <Drawer.Root key={item.label}>
                <Drawer.Trigger asChild>
                  <button
                    className={cn(
                      "relative flex h-full w-full items-center justify-center rounded-lg transition-all duration-200",
                      "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                    aria-label="Switch profile"
                    type="button"
                  >
                    <Avatar className="size-8 rounded-full border border-border">
                      <AvatarImage
                        src={
                          activeCircle?.circleData?.profile
                            ?.logo_url ||
                          generateFallback(
                            activeCircle?.role_name || "W",
                          )
                        }
                        alt=""
                      />

                      <AvatarFallback>
                        {activeCircle?.role_name?.[0] || "W"}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </Drawer.Trigger>

                <Drawer.Portal>
                  <Drawer.Overlay className="fixed inset-0 z-[1000] bg-black/40 backdrop-blur-sm" />

                  <Drawer.Content className="fixed bottom-0 left-0 right-0 z-[1001] mt-24 flex max-h-[85vh] flex-col rounded-t-[24px] border border-border bg-background outline-none">
                    <div className="flex justify-center py-3">
                      <div className="h-1.5 w-12 rounded-full bg-muted-foreground/30" />
                    </div>

                    <div className="px-4 pb-2">
                      <h2 className="text-lg font-semibold">
                        Switch Workspace
                      </h2>

                      <p className="text-sm text-muted-foreground">
                        Select a circle to continue
                      </p>
                    </div>

                    <div className="overflow-y-auto px-3 pb-6">
                      <UserCircleList />
                    </div>
                  </Drawer.Content>
                </Drawer.Portal>
              </Drawer.Root>
            );
          }

          const IconComponent = item.icon!;

          return (
            <Link
              key={item.label}
              href={item.href!}
              className="flex items-center justify-center"
            >
              <button
                className={cn(
                  "relative flex h-full w-full flex-col items-center justify-center rounded-lg transition-all duration-200",
                  "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive && "text-primary",
                )}
                aria-label={item.label}
                type="button"
              >
                <div
                  className={cn(
                    "flex items-center justify-center transition-all duration-200",
                    isActive
                      ? "text-primary"
                      : "text-foreground",
                  )}
                >
                  <IconComponent
                    strokeWidth={isActive ? 2 : 1.5}
                    className={cn(
                      "size-5 transition-colors duration-200",
                      isActive
                        ? "text-primary"
                        : "text-foreground",
                    )}
                  />
                </div>

                <span
                  className={cn(
                    "mt-0.5 text-[10px] font-medium",
                    isActive
                      ? "text-primary"
                      : "text-muted-foreground",
                  )}
                >
                  {item.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};