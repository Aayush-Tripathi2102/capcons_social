"use client";

import Link from "next/link";
import { LinkPreviewData } from "../useLinkPreview";
import { getDomain } from "../utils";

const PEERLIST_GREEN = "#00AA45";

export function PeerlistCard({ data }: { data: LinkPreviewData }) {
  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors"
      style={{ borderLeftColor: PEERLIST_GREEN, borderLeftWidth: "0.1875rem" }}
    >
      <div
        className="size-8 rounded-full flex items-center justify-center shrink-0"
        style={{ background: PEERLIST_GREEN }}
      >
        {/* Peerlist P icon */}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
          <path d="M4 4h7a6 6 0 0 1 0 12H4V4z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <p
          className="text-[0.6875rem] font-semibold uppercase tracking-wider"
          style={{ color: PEERLIST_GREEN }}
        >
          Peerlist
        </p>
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
        <p className="text-[0.6875rem] text-muted-foreground">
          {getDomain(data.url)}
        </p>
      </div>
    </Link>
  );
}
