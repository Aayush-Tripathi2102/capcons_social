"use client";

import Link from "next/link";
import Image from "next/image";
import { Smartphone, Download } from "lucide-react";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow } from "../LinkPreviewContent";
import { getDomain } from "../utils";

export function AppCard({ data }: { data: LinkPreviewData }) {
  const isAppStore = data.url.includes("apps.apple.com");
  const isPlayStore = data.url.includes("play.google.com");

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Link
        href={data.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 p-3 hover:bg-muted/50 transition-colors"
      >
        {(data.image || data.favicon) && (
          <Image
            src={data.image || data.favicon!}
            alt={data.title ?? "App icon"}
            width={56}
            height={56}
            className="size-14 rounded-2xl object-cover shrink-0 border border-border"
            unoptimized
          />
        )}
        {!data.image && !data.favicon && (
          <div className="size-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <Smartphone className="size-6 text-primary" />
          </div>
        )}
        <div className="flex-1 min-w-0 space-y-1">
          <LinkPreviewSiteRow
            icon={undefined}
            domain={
              isAppStore
                ? "App Store"
                : isPlayStore
                  ? "Google Play"
                  : getDomain(data.url)
            }
            accentColor="var(--primary)"
          />
          {data.title && (
            <p className="text-[0.8125rem] font-semibold text-foreground line-clamp-1">
              {data.title}
            </p>
          )}
          {data.description && (
            <p className="text-xs text-muted-foreground line-clamp-1">
              {data.description}
            </p>
          )}
        </div>
      </Link>
      <div className="flex gap-2 px-3 pb-3">
        {isAppStore && (
          <Link
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary text-primary-foreground text-[0.75rem] font-semibold hover:bg-primary/90 transition-colors"
          >
            <Download className="size-3.5" />
            App Store
          </Link>
        )}
        {isPlayStore && (
          <Link
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary text-primary-foreground text-[0.75rem] font-semibold hover:bg-primary/90 transition-colors"
          >
            <Download className="size-3.5" />
            Google Play
          </Link>
        )}
        {!isAppStore && !isPlayStore && (
          <Link
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-primary text-primary-foreground text-[0.75rem] font-semibold hover:bg-primary/90 transition-colors"
          >
            <Download className="size-3.5" />
            Download
          </Link>
        )}
      </div>
    </div>
  );
}
