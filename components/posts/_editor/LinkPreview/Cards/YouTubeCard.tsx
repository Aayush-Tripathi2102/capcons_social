"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow } from "../LinkPreviewContent";
import { getDomain, fmtDuration } from "../utils";

export function YouTubeCard({ data }: { data: LinkPreviewData }) {
  const [playing, setPlaying] = useState(false);

  const ytMatch = data.url.match(
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=|shorts\/|live\/)|youtu\.be\/)([^"&?\/\s]{11})/,
  );
  const ytId = ytMatch ? ytMatch[1] : null;

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card">
      <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
        {playing && ytId ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={`https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={data.title ?? "YouTube"}
          />
        ) : (
          <div
            className="absolute inset-0 cursor-pointer group"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (ytId) {
                setPlaying(true);
              } else {
                window.open(data.url, "_blank", "noopener,noreferrer");
              }
            }}
          >
            {data.image && (
              <Image
                src={data.image}
                alt={data.title ?? "YouTube thumbnail"}
                fill
                unoptimized
                className="object-cover opacity-90 group-hover:opacity-75 transition-opacity"
                onError={(e) => {
                  if (ytId) {
                    (e.target as HTMLImageElement).src =
                      `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
                  }
                }}
              />
            )}
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
            {/* Play button */}
            {ytId && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="size-14 rounded-full bg-red-600/95 group-hover:bg-red-500 group-hover:scale-110 transition-all flex items-center justify-center shadow-xl">
                  <Play className="size-6 text-white fill-white ml-1" />
                </div>
              </div>
            )}
            {/* YouTube badge */}
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/70 backdrop-blur-sm">
              <div className="size-3 rounded-sm bg-red-600 flex items-center justify-center">
                <Play className="size-1.5 text-white fill-white ml-px" />
              </div>
              <span className="text-[0.625rem] font-bold text-white uppercase tracking-wider">
                YouTube
              </span>
            </div>
            {/* Duration badge */}
            {data.videoUrl && (
              <div className="absolute bottom-2.5 right-2.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[0.625rem] font-bold">
                {fmtDuration(data.videoUrl)}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="px-3 py-2.5 bg-card">
        <LinkPreviewSiteRow
          icon={data.favicon}
          domain={data.siteName ?? "YouTube"}
          accentColor="#ff0000"
        />
        {data.title && (
          <p className="text-[0.8125rem] font-semibold text-foreground line-clamp-2 leading-snug mt-0.5">
            {data.title}
          </p>
        )}
        {data.authorName && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {data.authorName}
          </p>
        )}
      </div>
    </div>
  );
}
