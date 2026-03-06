"use client";

import { SpotifyCard } from "./SpotifyCard";
import type { LinkPreviewData } from "../useLinkPreview";

// SoundCloud is now handled by SpotifyCard (which handles both Spotify and SoundCloud)
export function SoundCloudCard({ data }: { data: LinkPreviewData }) {
  return <SpotifyCard data={data} />;
}
