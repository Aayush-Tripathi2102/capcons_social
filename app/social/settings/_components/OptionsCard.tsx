"use client";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";

export function OptionsCard({
  title,
  description,
  icon,
  badge,
  badgeVariant,
  isActive,
  isDanger,
  href,
  className,
}: {
  title: string;
  description?: string;
  icon: React.ReactNode;
  badge?: string;
  badgeVariant?: "red" | "green";
  isActive?: boolean;
  href?: string;
  isDanger?: boolean;
  className?: string;
}) {
  const router = useRouter();
  return (
    <div
      className={cn(
        "flex w-full cursor-pointer items-center justify-between rounded-lg p-1.5 transition-colors hover:bg-muted/50",
        isActive && "bg-muted",
        isDanger && "hover:bg-red-50 dark:hover:bg-red-950/30",
        className,
      )}
      onClick={() => {
        if (href) {
          router.push(href);
        }
      }}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div
            className={cn(
              "shrink-0 text-muted-foreground",
              isDanger && "text-red-500",
              isActive && "text-foreground",
            )}
          >
            {icon}
          </div>
        )}
        <div className="flex flex-col items-start leading-tight">
          <div className="flex items-center gap-2">
            <p
              data-slot="title"
              className={cn(
                "text-sm font-medium text-foreground",
                isDanger && "text-red-500",
                isActive && "font-medium",
              )}
            >
              {title}
            </p>
            {badge && (
              <span
                data-slot="badge"
                className={cn(
                  "rounded-lg px-2 py-0.5 text-xs font-medium whitespace-nowrap",
                  badgeVariant === "red" &&
                    "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-500",
                  badgeVariant === "green" &&
                    "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-500",
                )}
              >
                {badge}
              </span>
            )}
          </div>
          {description && (
            <p
              data-slot="description"
              className={cn(
                "text-xs text-muted-foreground line-clamp-1",
                isDanger && "text-red-500/70"
              )}>
              {description}
            </p>
          )}
        </div>
      </div>

      {!isDanger && (
        <ChevronRight className="size-4 shrink-0 text-muted-foreground opacity-50" />
      )}
    </div>
  );
}
