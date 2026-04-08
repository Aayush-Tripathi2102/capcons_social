"use client";

import Link from "next/link";
import { LockKeyhole, LogIn } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { APP_ROUTES } from "@/config/constants";
import { cn } from "@/lib/utils";

export function DiscussionAuthPrompt({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border/60 bg-muted/20",
        compact
          ? "flex flex-wrap items-center gap-2 px-3 py-2"
          : "mt-2 flex items-center justify-between gap-3 px-3 py-3",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        <LockKeyhole className="size-4 shrink-0" />
        <span className="truncate">
          Log in to reply, vote, and save comments.
        </span>
      </div>

      <Link
        className={cn(
          buttonVariants({ size: compact ? "xs" : "sm", variant: "outline" }),
          "shrink-0",
        )}
        href={APP_ROUTES.LOGIN}
      >
        <LogIn className="size-4" />
        Log in
      </Link>
    </div>
  );
}
