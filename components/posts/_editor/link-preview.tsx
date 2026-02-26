"use client";

import { useState } from "react";
import {
  X,
  Globe,
  Play,
  Music,
  Smartphone,
  Clock,
  BookOpen,
  User,
  Tag,
  Download,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LinkPreviewData } from "./use-link-preview";

function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function fmtDate(iso?: string) {
  if (!iso) return undefined;
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

function fmtDuration(s?: string) {
  if (!s) return undefined;
  const n = parseInt(s, 10);
  if (isNaN(n)) return s;
  const h = Math.floor(n / 3600),
    m = Math.floor((n % 3600) / 60),
    sec = n % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
}

function SiteRow({ data, accent }: { data: LinkPreviewData; accent?: string }) {
  const icon = data.appleTouchIcon ?? data.favicon;
  return (
    <div className="flex items-center gap-1.5 min-w-0">
      {icon ? (
        <img
          src={icon}
          alt=""
          className="size-3.5 rounded-sm object-contain shrink-0"
          onError={(e) =>
            ((e.target as HTMLImageElement).style.display = "none")
          }
        />
      ) : (
        <Globe className="size-3 text-zinc-400 shrink-0" />
      )}
      <span
        className="text-[11px] font-semibold uppercase tracking-wider truncate"
        style={accent ? { color: accent } : undefined}
      >
        {data.siteName ?? data.providerName ?? getDomain(data.url)}
      </span>
      {data.twitterSite && (
        <span className="text-[11px] text-zinc-400 ml-auto truncate">
          {data.twitterSite}
        </span>
      )}
    </div>
  );
}

function DismissBtn({ onDismiss }: { onDismiss: () => void }) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onDismiss();
      }}
      className="absolute top-2 right-2 z-20 size-6 rounded-full flex items-center justify-center bg-black/60 hover:bg-black/80 text-white opacity-0 group-hover:opacity-100 transition-opacity"
      aria-label="Remove preview"
    >
      <X className="size-3" />
    </button>
  );
}

function Labels({ labels }: { labels: LinkPreviewData["labels"] }) {
  if (!labels.length) return null;
  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-1 pt-2 mt-1 border-t border-zinc-200 dark:border-zinc-700/60">
      {labels.map(({ label, value }) => (
        <div key={label} className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
            {label}
          </p>
          <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate">
            {value}
          </p>
        </div>
      ))}
    </div>
  );
}

type CP = { data: LinkPreviewData; onDismiss: () => void };

function TwitterCard({ data }: CP) {
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border-l-4 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors p-4"
      style={{ borderLeftColor: "#1d9bf0" }}
    >
      <div className="flex items-start gap-3">
        <svg
          viewBox="0 0 24 24"
          className="size-4 shrink-0 mt-0.5 fill-current text-zinc-900 dark:text-white"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.747l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <div className="flex-1 min-w-0 space-y-1">
          {data.title && (
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {data.title}
            </p>
          )}
          {data.description && (
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed line-clamp-4">
              {data.description}
            </p>
          )}
          <p className="text-[11px] text-zinc-400">X (Twitter)</p>
        </div>
      </div>
    </a>
  );
}

function YouTubeCard({ data }: CP) {
  const [playing, setPlaying] = useState(false);
  const ytId = data.youtubeId;
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-black">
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
            className="absolute inset-0 cursor-pointer"
            onClick={() => setPlaying(true)}
          >
            {data.image && (
              <img
                src={data.image}
                alt={data.title ?? "YouTube thumbnail"}
                className="w-full h-full object-cover opacity-90"
                onError={(e) => {
                  const img = e.target as HTMLImageElement;
                  if (ytId && img.src.includes("maxresdefault"))
                    img.src = `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`;
                }}
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="size-14 rounded-full bg-red-600 hover:bg-red-500 transition-colors flex items-center justify-center shadow-2xl">
                <Play className="size-6 text-white fill-white ml-1" />
              </div>
            </div>
            {data.video?.duration && (
              <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-mono font-bold">
                {fmtDuration(data.video.duration)}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="px-3 py-2 bg-zinc-950">
        <SiteRow data={data} accent="#ff0000" />
        {data.title && (
          <p className="text-sm font-semibold text-white line-clamp-2 leading-snug mt-0.5">
            {data.title}
          </p>
        )}
        {data.authorName && (
          <p className="text-xs text-zinc-400 mt-0.5">{data.authorName}</p>
        )}
      </div>
    </div>
  );
}

function MusicCard({ data }: CP) {
  const { music } = data;
  const isSpotify = data.url.includes("spotify.com");

  const spotifyEmbedUrl = (() => {
    if (!isSpotify) return null;
    const m = data.url.match(
      /open\.spotify\.com\/(track|album|playlist|episode|show|artist)\/([a-zA-Z0-9]+)/,
    );
    return m
      ? `https://open.spotify.com/embed/${m[1]}/${m[2]}?utm_source=generator`
      : null;
  })();

  const accent = isSpotify
    ? "#1db954"
    : data.url.includes("soundcloud")
      ? "#ff5500"
      : undefined;

  if (spotifyEmbedUrl) {
    return (
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: accent ? `${accent}40` : undefined }}
      >
        <iframe
          src={spotifyEmbedUrl}
          width="100%"
          height="152"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          loading="lazy"
          className="block"
          title={data.title ?? "Spotify"}
          style={{ border: "none" }}
        />
      </div>
    );
  }

  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
      style={accent ? { borderColor: `${accent}40` } : undefined}
    >
      <div className="shrink-0 size-14 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-800">
        {data.image ? (
          <img
            src={data.image}
            alt={data.title ?? ""}
            className="w-full h-full object-cover"
            onError={(e) =>
              ((e.target as HTMLImageElement).parentElement!.style.display =
                "none")
            }
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center"
            style={accent ? { background: `${accent}20` } : undefined}
          >
            <Music className="size-6 text-primary" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <SiteRow data={data} accent={accent} />
        {data.title && (
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1">
            {data.title}
          </p>
        )}
        {(data.authorName ?? music?.musician) && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {data.authorName ?? music?.musician}
          </p>
        )}
        {music?.album && (
          <p className="text-[11px] text-zinc-400 italic">{music.album}</p>
        )}
        {music?.duration && (
          <p className="text-[11px] text-zinc-400">
            ♪ {fmtDuration(music.duration)}
          </p>
        )}
      </div>
    </a>
  );
}

function VideoCard({ data }: CP) {
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-black hover:opacity-95 transition-opacity"
    >
      <div className="relative w-full" style={{ minHeight: 140 }}>
        {data.image && (
          <img
            src={data.image}
            alt={data.title ?? ""}
            className="w-full object-cover opacity-80"
            style={{ maxHeight: 220 }}
            onError={(e) =>
              ((e.target as HTMLImageElement).style.display = "none")
            }
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="size-12 rounded-full bg-black/60 backdrop-blur-sm border border-white/20 flex items-center justify-center">
            <Play className="size-5 text-white fill-white ml-0.5" />
          </div>
        </div>
        {data.video?.duration && (
          <div className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-mono font-bold">
            {fmtDuration(data.video.duration)}
          </div>
        )}
      </div>
      <div className="px-3 py-2 bg-zinc-950">
        <SiteRow data={data} />
        {data.title && (
          <p className="text-sm font-semibold text-white line-clamp-2 leading-snug mt-0.5">
            {data.title}
          </p>
        )}
      </div>
    </a>
  );
}

function ArticleCard({ data }: CP) {
  const { article } = data;
  const accent = data.themeColor;
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
      style={accent ? { borderTopColor: accent, borderTopWidth: 3 } : undefined}
    >
      {data.image && (
        <div className="w-full max-h-48 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={data.image}
            alt={data.imageAlt ?? data.title ?? ""}
            className="w-full object-cover"
            onError={(e) =>
              ((e.target as HTMLImageElement).parentElement!.style.display =
                "none")
            }
          />
        </div>
      )}
      <div className="px-3 py-2.5 space-y-1">
        {article?.section && (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-primary">
            <BookOpen className="size-2.5" />
            {article.section}
          </span>
        )}
        <SiteRow data={data} accent={accent ?? undefined} />
        {data.title && (
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-3 leading-snug">
            {data.title}
          </p>
        )}
        {data.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {data.description}
          </p>
        )}
        {(article?.author || article?.publishedTime || article?.tag) && (
          <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 pt-0.5">
            {article.author && (
              <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <User className="size-3" />
                {article.author}
              </span>
            )}
            {article.publishedTime && (
              <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <Clock className="size-3" />
                {fmtDate(article.publishedTime)}
              </span>
            )}
            {article.tag && (
              <span className="flex items-center gap-1 text-[11px] text-zinc-500 dark:text-zinc-400">
                <Tag className="size-3" />
                {article.tag}
              </span>
            )}
          </div>
        )}
        <Labels labels={data.labels} />
      </div>
    </a>
  );
}

function LargeImageCard({ data }: CP) {
  const accent = data.themeColor;
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
    >
      {data.image && (
        <div className="w-full max-h-52 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={data.image}
            alt={data.imageAlt ?? data.title ?? ""}
            className="w-full object-cover"
            onError={(e) =>
              ((e.target as HTMLImageElement).parentElement!.style.display =
                "none")
            }
          />
        </div>
      )}
      <div className="px-3 py-2.5 space-y-0.5">
        <SiteRow data={data} accent={accent ?? undefined} />
        {data.title && (
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
            {data.title}
          </p>
        )}
        {data.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {data.description}
          </p>
        )}
        <Labels labels={data.labels} />
      </div>
    </a>
  );
}

function AppCard({ data }: CP) {
  const { app } = data;
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-zinc-50 dark:bg-zinc-900/60">
      <a
        href={data.url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex gap-3 p-3 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
      >
        <div className="shrink-0 size-14 rounded-2xl overflow-hidden bg-zinc-200 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700">
          {data.image ? (
            <img
              src={data.image}
              alt={app?.appName ?? data.title ?? ""}
              className="w-full h-full object-cover"
              onError={(e) =>
                ((e.target as HTMLImageElement).parentElement!.style.display =
                  "none")
              }
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/10">
              <Smartphone className="size-6 text-primary" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <SiteRow data={data} />
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1 mt-0.5">
            {app?.appName ?? data.title}
          </p>
          {data.description && (
            <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
              {data.description}
            </p>
          )}
        </div>
      </a>
      {(app?.appStoreUrl || app?.playStoreUrl) && (
        <div className="flex gap-2 px-3 pb-3">
          {app.appStoreUrl && (
            <a
              href={app.appStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:opacity-80 transition-opacity"
            >
              <Download className="size-3" />
              App Store
            </a>
          )}
          {app.playStoreUrl && (
            <a
              href={app.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 hover:opacity-80 transition-opacity"
            >
              <Download className="size-3" />
              Play Store
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryCard({ data }: CP) {
  const accent = data.themeColor;
  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
      style={
        accent ? { borderLeftColor: accent, borderLeftWidth: 3 } : undefined
      }
    >
      <div className="flex-1 min-w-0 space-y-0.5">
        <SiteRow data={data} accent={accent ?? undefined} />
        {data.title && (
          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-2 leading-snug">
            {data.title}
          </p>
        )}
        {data.description && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {data.description}
          </p>
        )}
        <Labels labels={data.labels} />
      </div>
      {data.image && (
        <div className="shrink-0 size-16 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-800">
          <img
            src={data.image}
            alt={data.imageAlt ?? data.title ?? ""}
            className="w-full h-full object-cover"
            onError={(e) =>
              ((e.target as HTMLImageElement).parentElement!.style.display =
                "none")
            }
          />
        </div>
      )}
    </a>
  );
}

export function LinkPreviewSkeleton() {
  return (
    <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden animate-pulse">
      <div className="w-full h-32 bg-zinc-200 dark:bg-zinc-800" />
      <div className="px-3 py-2.5 space-y-2">
        <div className="h-2.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
        <div className="h-3.5 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
        <div className="h-3 w-full bg-zinc-200 dark:bg-zinc-800 rounded-full" />
        <div className="h-3 w-2/3 bg-zinc-200 dark:bg-zinc-800 rounded-full" />
      </div>
    </div>
  );
}

export function LinkPreviewCard({
  data,
  onDismiss,
  className,
}: {
  data: LinkPreviewData;
  onDismiss: () => void;
  className?: string;
}) {
  const isYouTube = !!(
    data.youtubeId ?? /youtube\.com|youtu\.be/.test(data.url)
  );
  const isTwitter = /(twitter\.com|x\.com)\/.+\/status\/\d+/.test(data.url);
  const isSpotify = data.url.includes("spotify.com");

  let Card: React.FC<CP>;
  if (isTwitter) Card = TwitterCard;
  else if (isYouTube) Card = YouTubeCard;
  else if (isSpotify || data.cardKind === "music") Card = MusicCard;
  else {
    switch (data.cardKind) {
      case "large_image":
        Card = LargeImageCard;
        break;
      case "article":
        Card = ArticleCard;
        break;
      case "video":
        Card = VideoCard;
        break;
      case "app":
        Card = AppCard;
        break;
      default:
        Card = SummaryCard;
    }
  }

  return (
    <div className={cn("group relative", className)}>
      <DismissBtn onDismiss={onDismiss} />
      <Card data={data} onDismiss={onDismiss} />
    </div>
  );
}
