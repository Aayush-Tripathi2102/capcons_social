"use client";

import { LinkPreviewData } from "./useLinkPreview";
import { LinkPreviewRoot } from "./LinkPreviewRoot";
import { AppCard } from "./Cards/AppCard";
import { ArticleCard } from "./Cards/ArticleCard";
import { LargeImageCard } from "./Cards/LargeImageCard";
import { SummaryCard } from "./Cards/SummaryCard";
import { DirectMediaCard } from "./Cards/DirectMediaCard";
import { DiscordCard } from "./Cards/DiscordCard";
import { PeerlistCard } from "./Cards/PeerlistCard";
import { SlackCard } from "./Cards/SlackCard";
import { SpotifyCard } from "./Cards/SpotifyCard";
import { InstagramCard } from "./Cards/InstagramCard";
import { TikTokCard } from "./Cards/TikTokCard";
import { SoundCloudCard } from "./Cards/SoundCloudCard";
import { TwitterCard } from "./Cards/TwitterCard";
import { YouTubeCard } from "./Cards/YouTubeCard";

export function LinkPreviewCard({
  data,
  onDismiss,
  className,
}: {
  data: LinkPreviewData;
  onDismiss: () => void;
  className?: string;
}) {
  let Card: React.FC<{ data: LinkPreviewData }>;

  switch (data.cardKind) {
    case "direct_media":
      Card = DirectMediaCard;
      break;
    case "discord":
      Card = DiscordCard;
      break;
    case "peerlist":
      Card = PeerlistCard;
      break;
    case "slack":
      Card = SlackCard;
      break;
    case "youtube":
      Card = YouTubeCard;
      break;
    case "twitter":
      Card = TwitterCard;
      break;
    case "music":
      if (data.url.includes("spotify.com")) Card = SpotifyCard;
      else if (data.url.includes("soundcloud.com")) Card = SoundCloudCard;
      else Card = SummaryCard;
      break;
    case "app":
      Card = AppCard;
      break;
    case "large_image":
      Card = LargeImageCard;
      break;
    case "article":
      Card = ArticleCard;
      break;
    case "video":
      if (data.url.includes("tiktok.com")) Card = TikTokCard;
      else Card = LargeImageCard;
      break;
    default:
      if (data.url.includes("instagram.com")) Card = InstagramCard;
      else Card = SummaryCard;
  }

  return (
    <LinkPreviewRoot className={className} onDismiss={onDismiss}>
      <Card data={data} />
    </LinkPreviewRoot>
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
