"use client";

import Link from "next/link";
import Image from "next/image";
import { Globe } from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Site Row (favicon + domain label) ─────────────────────────────────────
export function LinkPreviewSiteRow({
  icon,
  domain,
  twitterSite,
  accentColor,
}: {
  icon?: string | null;
  domain: string;
  twitterSite?: string | null;
  accentColor?: string;
}) {
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      {icon ? (
        <img
          src={icon}
          alt=""
          className="size-3.5 rounded-sm object-contain shrink-0"
          onError={(e) =>
            ((e.target as HTMLImageElement).style.display = "none")
          }
        />
      ) : (
        <Globe className="size-3 text-muted-foreground shrink-0" />
      )}
      <span
        className="text-[0.6875rem] font-semibold uppercase tracking-wider truncate text-muted-foreground"
        style={accentColor ? { color: accentColor } : undefined}
      >
        {domain}
      </span>
      {twitterSite && (
        <span className="text-[0.6875rem] text-muted-foreground ml-auto truncate">
          {twitterSite}
        </span>
      )}
    </div>
  );
}

// ─── Title + Description ────────────────────────────────────────────────────
export function LinkPreviewLabels({
  title,
  description,
  className,
}: {
  title?: string | null;
  description?: string | null;
  className?: string;
}) {
  return (
    <div className={cn("space-y-0.5", className)}>
      {title && (
        <p className="text-[0.8125rem] font-semibold text-foreground line-clamp-2 leading-snug">
          {title}
        </p>
      )}
      {description && (
        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
}
