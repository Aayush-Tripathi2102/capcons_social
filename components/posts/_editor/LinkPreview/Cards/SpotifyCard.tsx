"use client";

import Link from "next/link";
import { Music } from "lucide-react";
import { cn } from "@/lib/utils";
import { LinkPreviewData } from "../useLinkPreview";
import { LinkPreviewSiteRow } from "../LinkPreviewContent";
import { getDomain } from "../utils";
import Image from "next/image";

const SPOTIFY_GREEN = "#1DB954";
const SOUNDCLOUD_ORANGE = "#FF5500";

export function SpotifyCard({ data }: { data: LinkPreviewData }) {
  const isSpotify = data.url.includes("spotify.com");
  const isSoundCloud = data.url.includes("soundcloud.com");
  const accentColor = isSpotify
    ? SPOTIFY_GREEN
    : isSoundCloud
      ? SOUNDCLOUD_ORANGE
      : "var(--primary)";
  const label = isSpotify
    ? "Spotify"
    : isSoundCloud
      ? "SoundCloud"
      : getDomain(data.url);

  // Try to derive an embed URL
  let embedUrl: string | null = null;
  if (isSpotify) {
    const m = data.url.match(
      /spotify\.com\/(track|album|playlist|episode)\/([A-Za-z0-9]+)/,
    );
    if (m) embedUrl = `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
  } else if (isSoundCloud) {
    embedUrl = `https://w.soundcloud.com/player/?url=${encodeURIComponent(data.url)}&color=%23FF5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
  }

  return (
    <div
      className="group relative rounded-xl border border-border bg-card overflow-hidden transition-all hover:shadow-lg"
      style={{ borderTopColor: accentColor, borderTopWidth: "0.1875rem" }}
    >
      {/* Background Glow Effect */}
      {data.image && (
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
          <Image
            src={data.image}
            alt=""
            fill
            className="object-cover blur-2xl scale-150"
            unoptimized
          />
        </div>
      )}

      <div className="relative z-10 flex flex-col h-full">
        {/* Header - Always show site info */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-border/40 bg-card/40 backdrop-blur-md">
          <LinkPreviewSiteRow
            icon={data.favicon}
            domain={label}
            accentColor={accentColor}
          />
          <Link
            href={data.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[0.6875rem] font-bold tracking-tight hover:opacity-80 flex items-center gap-1 transition-opacity uppercase"
            style={{ color: accentColor }}
          >
            LISTEN
            <svg
              viewBox="0 0 24 24"
              width="10"
              height="10"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path d="M7 17l9.2-9.2M17 17V7.8H7.8" />
            </svg>
          </Link>
        </div>

        {/* Content Area */}
        <div className="flex flex-col">
          {/* Embed player if available */}
          {embedUrl && (
            <div className="w-full">
              {isSpotify && (
                <iframe
                  src={embedUrl}
                  width="100%"
                  height="80"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="block opacity-90 transition-opacity hover:opacity-100"
                />
              )}
              {isSoundCloud && (
                <iframe
                  width="100%"
                  height="80"
                  scrolling="no"
                  frameBorder="no"
                  allow="autoplay"
                  src={embedUrl}
                  className="block"
                />
              )}
            </div>
          )}

          {/* Info bar (Always visible to some extent or used as fallback) */}
          {(!embedUrl || (data.title && data.image)) && (
            <div
              className={cn(
                "flex items-center gap-3 p-3 transition-colors",
                embedUrl ? "bg-card/20" : "bg-card",
              )}
            >
              {data.image ? (
                <div className="relative size-14 shrink-0 shadow-md rounded-lg overflow-hidden group-hover:scale-105 transition-transform">
                  <Image
                    src={data.image}
                    alt={data.title ?? label}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ) : (
                <div
                  className="size-14 rounded-lg flex items-center justify-center shrink-0 shadow-inner"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}dd, ${accentColor})`,
                  }}
                >
                  <Music className="size-7 text-white drop-shadow-sm" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                {data.title && (
                  <p className="text-[0.875rem] font-bold text-foreground line-clamp-1 leading-tight tracking-tight">
                    {data.title}
                  </p>
                )}
                {data.authorName && (
                  <p className="text-xs font-medium text-muted-foreground line-clamp-1 mt-0.5">
                    {data.authorName}
                  </p>
                )}
                {!data.title && !data.authorName && (
                  <p className="text-xs text-muted-foreground italic">
                    Open in {label} to listen
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
