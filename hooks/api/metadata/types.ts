// hooks/api/metadata/types.ts
import { TApiBaseResponse } from "@/hooks/api/shared/types";

export type CardKind =
  | "large_image"
  | "summary"
  | "article"
  | "video"
  | "music"
  | "app"
  | "direct_media"
  | "discord"
  | "peerlist"
  | "slack"
  | "github"
  | "youtube"
  | "twitter";

export interface TMetadataResponse extends TApiBaseResponse {
  url: string;
  title?: string | null;
  description?: string;
  image?: string;
  imageAlt?: string;
  siteName?: string;
  favicon?: string;
  authorName?: string;
  date?: string;
  videoUrl?: string;
  audioUrl?: string;
  themeColor?: string;
  cardKind: CardKind;
  mediaType?: "image" | "video" | "audio";
  _blocked?: boolean;
}

export type LinkPreviewData = TMetadataResponse;
