import { FeedMode } from "./types/profile.types";

export const queryKeys = {
  profile:   (username: string) => ["profile", username] as const,
  feed:      (userId: string, mode: FeedMode) => ["feed", userId, mode] as const,
  media:     (userId: string) => ["media", userId] as const,
  followers: (userId: string) => ["followers", userId] as const,
  following: (userId: string) => ["following", userId] as const,
};
