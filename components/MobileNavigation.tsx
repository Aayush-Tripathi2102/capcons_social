"use client";
import { cn } from "@/lib/utils";
import {
  MagnifyingGlassIcon,
  UserIcon,
  PlusIcon,
  BookmarkIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { HouseIcon } from "@/lib/icons/HomeIcon";
import React from "react";
import { usePathname } from "next/navigation";

type IconComponentType = React.ElementType<{ className?: string }>;

export interface MenuDockItem {
  label: string;
  icon?: IconComponentType;
  href: string;
}

const navItems: MenuDockItem[] = [
  { label: "Home", icon: HouseIcon, href: "/social" },
  { label: "Search", icon: MagnifyingGlassIcon, href: "/social/explore" },
  { label: "Create", icon: PlusIcon, href: "/social" },
  { label: "Bookmarks", icon: BookmarkIcon, href: "/social/bookmarks" },
  { label: "Profile", icon: UserIcon, href: "/social/profile" },
];

export const MobileNavigation = () => {
  const pathname = usePathname();

  return (
    <nav
      className={cn(
        "fixed bottom-0 z-999 lg:hidden inset-x-0 justify-between shadow-sm safe-area-bottom",
      )}
      style={{ willChange: "transform", transform: "translateZ(0)" }}
    >
      <div className="grid h-16 shadow-sm bg-background/80 backdrop-blur-md border-t border-border grid-cols-5 mx-auto">
        {navItems.map((item, index) => {
          const IconComponent = item.icon!;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.label}
              href={item.href}
              className="flex justify-center items-center"
            >
              <button
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200 h-full w-full",
                  "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isActive && "text-primary",
                )}
                aria-label={item.label}
                type="button"
              >
                <div
                  className={cn(
                    "flex items-center justify-center transition-all duration-200",
                    isActive ? "text-primary" : "text-foreground",
                  )}
                >
                  <IconComponent
                    strokeWidth={isActive ? 2 : 1.5}
                    className={cn(
                      "transition-colors size-6 duration-200",
                      isActive ? "text-primary" : "text-foreground",
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] mt-0.5 font-medium",
                    isActive ? "text-primary" : "text-muted-foreground",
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
