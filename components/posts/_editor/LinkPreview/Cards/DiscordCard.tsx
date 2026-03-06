"use client";

import Link from "next/link";
import { LinkPreviewData } from "../useLinkPreview";

export function DiscordCard({ data }: { data: LinkPreviewData }) {
  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors overflow-hidden relative"
      style={{ borderLeftColor: "#5865F2", borderLeftWidth: "0.1875rem" }}
    >
      {/* Discord blurple accent band */}
      <div className="absolute inset-y-0 left-0 w-1 bg-[#5865F2] rounded-l-xl" />
      <div className="size-8 rounded-full bg-[#5865F2] flex items-center justify-center shrink-0 ml-1">
        <svg width="16" height="16" viewBox="0 0 127.14 96.36" fill="white">
          <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,46,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,46,96.12,53,91.08,65.69,84.69,65.69Z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="text-[0.6875rem] font-semibold text-[#5865F2] uppercase tracking-wider">
          Discord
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
      </div>
    </Link>
  );
}
