"use client";

import Link from "next/link";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow } from "../LinkPreviewContent";
import { LinkPreviewImage } from "../LinkPreviewImage";
import { getDomain } from "../utils";

export function LargeImageCard({ data }: { data: LinkPreviewData }) {
  const accent = data.themeColor;

  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-border bg-card hover:bg-muted/40 transition-colors duration-150 overflow-hidden"
      style={
        accent
          ? { borderBottomColor: accent, borderBottomWidth: "0.1875rem" }
          : undefined
      }
    >
      {data.image && (
        <LinkPreviewImage
          src={data.image}
          alt={data.imageAlt ?? data.title ?? ""}
          containerClassName="w-full h-44"
        />
      )}
      <div className="px-3 py-2.5 space-y-1">
        <LinkPreviewSiteRow
          icon={data.favicon}
          domain={data.siteName ?? getDomain(data.url)}
        />
        {data.title && (
          <p className="text-[0.8125rem] font-semibold text-foreground line-clamp-2 leading-snug">
            {data.title}
          </p>
        )}
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
            {data.description}
          </p>
        )}
      </div>
    </Link>
  );
}
