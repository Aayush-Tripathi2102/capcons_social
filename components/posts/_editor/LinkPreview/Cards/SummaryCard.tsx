"use client";

import Link from "next/link";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow, LinkPreviewLabels } from "../LinkPreviewContent";
import { LinkPreviewImage } from "../LinkPreviewImage";
import { getDomain } from "../utils";
import { Link as LinkIcon } from "lucide-react";

export function SummaryCard({ data }: { data: LinkPreviewData }) {
  const accent = data.themeColor;
  const hasImage = !!data.image;

  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted/60 transition-colors duration-150 group"
      style={
        accent
          ? { borderLeftColor: accent, borderLeftWidth: "0.1875rem" }
          : { borderLeftColor: "var(--primary)", borderLeftWidth: "0.1875rem" }
      }
    >
      <div className="flex-1 min-w-0 space-y-1">
        <LinkPreviewSiteRow
          icon={data.favicon}
          domain={data.siteName ?? getDomain(data.url)}
        />
        <LinkPreviewLabels title={data.title} description={data.description} />
      </div>

      {hasImage ? (
        <LinkPreviewImage
          src={data.image}
          alt={data.imageAlt ?? data.title ?? ""}
          containerClassName="shrink-0 size-16 rounded-lg"
          fallback={
            <div className="flex items-center justify-center w-full h-full text-muted-foreground bg-muted rounded-lg">
              <LinkIcon className="size-5" />
            </div>
          }
        />
      ) : null}
    </Link>
  );
}
