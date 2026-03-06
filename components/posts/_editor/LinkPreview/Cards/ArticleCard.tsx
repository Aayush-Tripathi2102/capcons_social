"use client";

import Link from "next/link";
import { BookOpen, User, Clock } from "lucide-react";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow, LinkPreviewLabels } from "../LinkPreviewContent";
import { LinkPreviewImage } from "../LinkPreviewImage";
import { getDomain, fmtDate } from "../utils";

export function ArticleCard({ data }: { data: LinkPreviewData }) {
  const accent = data.themeColor;

  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors duration-150 overflow-hidden"
      style={
        accent
          ? { borderTopColor: accent, borderTopWidth: "0.1875rem" }
          : { borderTopColor: "var(--primary)", borderTopWidth: "0.1875rem" }
      }
    >
      {data.image && (
        <LinkPreviewImage
          src={data.image}
          alt={data.imageAlt ?? data.title ?? ""}
          containerClassName="w-full h-36"
        />
      )}
      <div className="p-3 space-y-2">
        <LinkPreviewSiteRow
          icon={data.favicon}
          domain={data.siteName ?? getDomain(data.url)}
        />
        <LinkPreviewLabels title={data.title} description={data.description} />
        <div className="flex items-center gap-3 pt-0.5">
          {data.authorName && (
            <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
              <User className="size-3 shrink-0" />
              <span className="truncate max-w-32">{data.authorName}</span>
            </span>
          )}
          {data.date && (
            <span className="flex items-center gap-1 text-[0.6875rem] text-muted-foreground">
              <Clock className="size-3 shrink-0" />
              {fmtDate(data.date)}
            </span>
          )}
          <BookOpen className="size-3 text-primary ml-auto shrink-0" />
        </div>
      </div>
    </Link>
  );
}
