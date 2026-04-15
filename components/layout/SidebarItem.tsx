"use client";
import React, { isValidElement } from "react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { IconType } from "react-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function SidebarItem({
  href = "",
  icon,
  rightIcon,
  badge,
  loading = false,
  children,
  border = false,
  variant = "default",
  disabled = false,
  onClick,
  isCompressed = false,
}: {
  href?: string;
  icon?: IconType | React.ReactNode;
  rightIcon?: IconType | React.ReactNode;
  badge?: React.ReactNode;
  loading?: boolean;
  children?: React.ReactNode;
  border?: boolean;
  disabled?: boolean;
  variant?: "secondary" | "default";
  onClick?: () => void;
  isCompressed?: boolean;
}) {
  const pathname = usePathname();
  const isActive =
    href === "/" || href === "/social"
      ? pathname === href
      : pathname === href || pathname.startsWith(`${href}/`);

  const LeftComponent = typeof icon === "function" ? icon : null;
  const RightComponent = typeof rightIcon === "function" ? rightIcon : null;

  return (
    <Link
      href={href}
      className={`${border ? "border-l border-zinc-300 px-1" : null}`}
    >
      <div className="flex gap-1 items-center">
        <Button
          type="button"
          variant={isActive ? "secondary" : "ghost"}
          className={cn(
            "flex items-center justify-between w-full font-normal text-foreground/90 ml-1 transition-all duration-300",
            isActive &&
              `border-none shadow-none ${
                variant === "secondary" ? "bg-secondary" : "bg-transparent"
              }`,
            isCompressed && "justify-center px-2"
          )}
          onClick={onClick}
          disabled={disabled}
        >
          <span className={cn(
            "flex items-center gap-2 font-medium",
            isCompressed && "gap-0"
          )}>
            <span className="shrink-0">
              {LeftComponent && (
                <LeftComponent className="-ms-1 opacity-60" size={16} />
              )}
              {isValidElement(icon) && !LeftComponent && icon}
            </span>

            <span
              className={cn(
                "whitespace-nowrap overflow-hidden transition-[max-width,opacity] duration-300 ease-in-out",
                isCompressed ? "max-w-0 opacity-0" : "max-w-48 opacity-100"
              )}
            >
              {children}
            </span>
          </span>

          <span
            className={cn(
              "flex items-center gap-2 overflow-hidden transition-[max-width,opacity] duration-300 ease-in-out",
              isCompressed ? "max-w-0 opacity-0" : "max-w-48 opacity-100"
            )}
          >
            {loading && (
              <Loader2 className="animate-spin opacity-70" size={16} />
            )}

            {!loading && RightComponent && (
              <RightComponent className="-me-1 opacity-60" size={16} />
            )}
            {!loading &&
              isValidElement(rightIcon) &&
              !RightComponent &&
              rightIcon}

            {badge && (
              <span className="text-xs bg-muted px-2 py-0.5 rounded-full opacity-80 whitespace-nowrap">
                {badge}
              </span>
            )}
          </span>
        </Button>
      </div>
    </Link>
  );
}
