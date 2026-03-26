"use client";

import Link from "next/link";
import Image from "next/image";
import { LinkPreviewData } from "../useLinkPreview";

export function TwitterCard({ data }: { data: LinkPreviewData }) {
  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block p-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
      style={{ borderLeftColor: "#1DA1F2", borderLeftWidth: "0.1875rem" }}
    >
      {/* Header row */}
      <div className="flex items-center gap-2 mb-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#1DA1F2">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.743l7.732-8.835L1.254 2.25H8.08l4.259 5.63L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span className="text-xs sm:text-sm font-semibold text-[#1DA1F2] uppercase tracking-wider">
          X / Twitter
        </span>
      </div>

      {/* Author */}
      {data.authorName && (
        <p className="text-xs sm:text-sm font-semibold text-foreground mb-1">
          {data.authorName}
        </p>
      )}

      {/* Tweet text */}
      {data.description && (
        <p className="text-xs sm:text-sm text-foreground leading-relaxed line-clamp-4 mb-2">
          {data.description}
        </p>
      )}

      {/* Media */}
      {data.image && (
        <div className="mt-2 rounded-lg overflow-hidden border border-border">
          <Image
            src={data.image}
            alt="Tweet media"
            width={500}
            height={280}
            unoptimized
            className="w-full object-cover max-h-60"
          />
        </div>
      )}

      {/* Date */}
      {data.date && (
        <p className="text-[0.6875rem] text-muted-foreground mt-2">
          {new Date(data.date).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      )}
    </Link>
  );
}
