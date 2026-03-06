"use client";

import Link from "next/link";
import { Download, Play, Music, Image as ImageIcon } from "lucide-react";
import { LinkPreviewData } from "../useLinkPreview";
import { getDomain } from "../utils";
import Image from "next/image";

export function DirectMediaCard({ data }: { data: LinkPreviewData }) {
  const isImage = data.mediaType === "image";
  const isVideo = data.mediaType === "video";
  const domain = getDomain(data.url);

  const Icon = isVideo ? Play : isImage ? ImageIcon : Music;

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      {/* Preview area */}
      {isImage && data.image && (
        <div className="w-full max-h-60 overflow-hidden bg-muted">
          <Image
            src={data.image}
            alt="Media preview"
            width={600}
            height={400}
            unoptimized
            className="w-full object-cover"
          />
        </div>
      )}
      {isVideo && data.videoUrl && (
        <video
          src={data.videoUrl}
          controls
          className="w-full max-h-60 bg-black"
        />
      )}
      {data.audioUrl && (
        <div className="p-3 bg-muted flex items-center gap-3">
          <div className="size-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Music className="size-4 text-primary" />
          </div>
          <audio src={data.audioUrl} controls className="flex-1 min-w-0" />
        </div>
      )}

      <div className="flex items-center justify-between gap-3 px-3 py-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <Icon className="size-3 text-primary shrink-0" />
            <span className="text-[0.6875rem] font-semibold text-muted-foreground uppercase tracking-wider truncate">
              {domain}
            </span>
          </div>
          <p className="text-[0.8125rem] font-medium text-foreground truncate mt-0.5">
            {data.url.split("/").pop() || domain}
          </p>
        </div>
        <Link
          href={data.url}
          download
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.75rem] font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          <Download className="size-3.5" />
          Download
        </Link>
      </div>
    </div>
  );
}
