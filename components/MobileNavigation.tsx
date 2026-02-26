"use client";
import { cn } from "@/lib/utils";
import {
  MagnifyingGlassIcon,
  ShoppingBagIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import Link from "next/link";
import { HouseIcon } from "@/lib/icons/HomeIcon";
import React from "react";

type IconComponentType = React.ElementType<{ className?: string }>;

export interface MenuDockItem {
  label: string;
  icon?: IconComponentType;
  onClick?: () => void;
  href?: string;
}

const defaultItems: Omit<MenuDockItem, "onClick">[] = [
  { label: "home", icon: HouseIcon, href: "/" },
  { label: "Search", icon: MagnifyingGlassIcon, href: "/search" },
  { label: "NEW", href: "/collections?new_arrival=true" },
  { label: "Cart", icon: ShoppingBagIcon },
  { label: "Profile", icon: UserIcon },
];

export const MobileNavigation = () => {
  return (
    <nav
      className={cn(
        "fixed bottom-0 z-50 sm:hidden inset-x-0 justify-between bg-gray-100 shadow-sm safe-area-bottom",
      )}
      style={{ willChange: "transform", transform: "translateZ(0)" }}
    >
      <div className="grid h-16 shadow-sm bg-white grid-cols-5 mx-auto">
        {defaultItems.map((item, index) => {
          // --- Special handling for Cart ---
          if (item.label === "Cart") {
            const IconComponent = item.icon!;
            return (
              <button
                key="cart"
                className={cn(
                  "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200",
                  "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
                aria-label="Cart"
                type="button"
              >
                <div className="flex items-center justify-center text-black transition-all duration-200">
                  <IconComponent
                    strokeWidth={1}
                    className="transition-colors text-black size-6 duration-200"
                  />
                </div>
              </button>
            );
          }

          // --- Special handling for Profile/Auth ---
          if (item.label === "Profile") {
            const IconComponent = item.icon!;
            return (
              <Link
                key="profile"
                href="/profile"
                className="flex justify-center items-center"
              >
                <button
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200",
                    "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                  aria-label="Profile"
                  type="button"
                >
                  <div className="flex items-center justify-center text-black transition-all duration-200">
                    <IconComponent
                      strokeWidth={1}
                      className="transition-colors text-black size-6 duration-200"
                    />
                  </div>
                </button>
              </Link>
            );
          }

          if (item.label === "NEW") {
            return (
              <Link
                key="new"
                className="flex justify-center cursor-pointer items-center"
                href={item.href!}
              >
                <button
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200",
                    "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                  aria-label="NEW"
                  type="button"
                >
                  <div className="flex items-center justify-center text-black transition-all duration-200">
                    <span className="text-sm font-light ">NEW</span>
                  </div>
                </button>
              </Link>
            );
          }

          if (item.icon) {
            const IconComponent = item.icon;
            return (
              <React.Fragment key={`${item.label}-${index}`}>
                {item.href ? (
                  <Link
                    className="flex justify-center items-center"
                    href={item.href}
                  >
                    <button
                      className={cn(
                        "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200",
                        "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      )}
                      aria-label={item.label}
                      type="button"
                    >
                      <div className="flex items-center justify-center text-black transition-all duration-200">
                        <IconComponent
                          strokeWidth={1}
                          className="transition-colors text-black size-6 duration-200"
                        />
                      </div>
                    </button>
                  </Link>
                ) : (
                  <button
                    className={cn(
                      "relative flex flex-col items-center justify-center rounded-lg transition-all duration-200",
                      "hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                    aria-label={item.label}
                    type="button"
                  >
                    <div className="flex items-center justify-center text-black transition-all duration-200">
                      <IconComponent
                        strokeWidth={1}
                        className="transition-colors text-black size-6 duration-200"
                      />
                    </div>
                  </button>
                )}
              </React.Fragment>
            );
          }

          return null; // fallback if neither icon nor special case
        })}
      </div>
    </nav>
  );
};
