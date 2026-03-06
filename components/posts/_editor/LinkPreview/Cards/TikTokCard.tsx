"use client";

import Link from "next/link";
import Image from "next/image";
import { Play } from "lucide-react";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewImage } from "../LinkPreviewImage";

export function TikTokCard({ data }: { data: LinkPreviewData }) {
  return (
    <Link
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex rounded-xl border border-border bg-card overflow-hidden hover:bg-muted/50 transition-colors group"
    >
      {/* Thumbnail Side */}
      <div className="relative w-24 shrink-0 bg-muted">
        <LinkPreviewImage
          src={data.image}
          containerClassName="w-full h-full"
          alt={data.title ?? "TikTok"}
          className="object-cover"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors">
          <div className="size-8 rounded-full bg-white/90 flex items-center justify-center">
            <Play className="size-3.5 fill-black text-black ml-0.5" />
          </div>
        </div>
      </div>

      {/* Info Side */}
      <div className="flex-1 p-3 flex flex-col justify-center min-w-0 gap-1">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-[0.75rem] tracking-wide text-foreground">
            TikTok
          </span>
          {data.favicon && (
            <Image
              src={data.favicon}
              alt=""
              className="size-3.5 rounded-sm"
              width={14}
              height={14}
              unoptimized
            />
          )}
        </div>
        {data.authorName && (
          <p className="text-[0.6875rem] text-muted-foreground font-medium">
            @{data.authorName.replace("@", "")}
          </p>
        )}
        {data.title && (
          <p className="text-[0.8125rem] text-foreground line-clamp-2 leading-snug">
            {data.title}
          </p>
        )}
        {data.description && (
          <p className="text-xs text-muted-foreground line-clamp-2">
            {data.description}
          </p>
        )}
      </div>
    </Link>
  );
}
