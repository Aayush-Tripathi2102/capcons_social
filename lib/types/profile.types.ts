export type VerifiedType = "blue" | "gold" | null;
export type ProfileTab   = "posts" | "replies" | "media" | "likes";
export type FeedMode     = "posts" | "replies" | "likes";

export interface PostPreview {
  id:                   string;
  content:              string;
  createdAt:            string;
  likesCount:           number;
  repliesCount:         number;
  retweetsCount:        number;
  bookmarksCount:       number;
  mediaUrls?:           string[];
  isLikedByViewer:      boolean;
  isRetweetedByViewer:  boolean;
  isBookmarkedByViewer: boolean;
  isPinned?:            boolean;
}

export interface Highlight {
  id:       string;
  label:    string;
  coverUrl: string;
}

export interface ProfileUser {
  id:                 string;
  username:           string;
  displayName:        string;
  bio:                string;       // max 160 chars
  avatarUrl:          string;
  coverUrl?:          string;
  isVerified:         boolean;
  verifiedType:       VerifiedType;
  location?:          string;
  websiteUrl?:        string;
  createdAt:          string;       // ISO-8601
  followersCount:     number;
  followingCount:     number;
  postsCount:         number;
  isFollowedByViewer: boolean;
  followsViewer:      boolean;
  isBlockedByViewer:  boolean;
  isOwner:            boolean;
  pinnedPost?:        PostPreview;
  highlights:         Highlight[];
}

export interface UpdateProfileInput {
  displayName:  string;
  bio:          string;
  location?:    string;
  websiteUrl?:  string;
  coverImage?:  FileList;
  avatarImage?: FileList;
}
