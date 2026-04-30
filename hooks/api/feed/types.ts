// hooks/api/feed/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

/* -------------------------------------------------------------------------- */
/*                               Request DTOs                                 */
/* -------------------------------------------------------------------------- */

export type TGetFeedDTO = {
  page?: number;
  length?: number;
};

export type TUploadedFile = {
  key: string;
  url: string;
  name: string;
  size: number;
  type: string;
  path: string;
};

export type TPollOptionPayload = {
  id: string;
  text: string;
  votes: number;
};

export type TPollPayload = {
  question: string;
  options: TPollOptionPayload[];
  expires_at: string;
  is_active: boolean;
};

export type TCreatePostDTO = {
  circle_id?: string;
  author_id: string;
  author_type: "circle" | "user";
  content: string;
  links?: string[];
  tags?: string[];
  reshare_pid?: string;
  media?: TUploadedFile[];
  is_poll?: boolean;
  poll?: TPollPayload;
};

export type TLikeFeedDTO = {
  target_id: string;
  target_type: string;
};

export type TBookmarkFeedDTO = {
  content_id: string;
  content_type: "event" | "job" | "post";
};

/* -------------------------------------------------------------------------- */
/*                               Response Types                               */
/* -------------------------------------------------------------------------- */

export type TReply = {
  reply_id: string;
  author_id: string;
  text: string;
  created_at: string | Date;
};

export type TComment = {
  comment_id: string;
  author_id: string;
  text: string;
  created_at: string | Date;
  replies?: TReply[];
};

export type TPollOption = {
  id: string;
  text: string;
  votes: number;
};

export type TPoll = {
  question: string;
  options: TPollOption[];
  total_vote: number;
  expires_at: string;
  is_active: boolean;
};

export type TPostContent = {
  content?: string;
  object_links?: string[];
  likes?: number;
  author_name?: string;
  author_slug?: string;
  author_pfp?: string;
  circle_id?: string;
  reshare_pid?: string;
  shares?: number;
  tags?: string[];
  is_poll?: boolean;
  is_voted?: boolean;
  vote_option_id?: string;
  mentions?: string[];
  is_bookmarked?: boolean;
  poll?: TPoll;
};

export type TBlogContent = {
  title: string;
  content: string;
  images?: string[];
  summary?: string;
  author_name?: string;
  author_slug?: string;
  author_pfp?: string;
  circle_id?: string;
  reshare_pid?: string;
  shares?: number;
  tags?: string[];
};

export type TProductContent = {
  name: string;
  price: number;
  images: string[];
  description: string;
  currency?: string;
  author_name?: string;
  author_slug?: string;
  author_pfp?: string;
  circle_id?: string;
  reshare_pid?: string;
  shares?: number;
  tags?: string[];
};

export type TEventContent = {
  title: string;
  event_date: string;
  location: string;
  details: string;
  cover_image?: string;
  author_name?: string;
  author_slug?: string;
  author_pfp?: string;
  circle_id?: string;
  reshare_pid?: string;
  shares?: number;
  tags?: string[];
};

export type TFeedItemContent = (
  | TPostContent
  | TBlogContent
  | TProductContent
  | TEventContent
) & {
  is_poll?: boolean;
  is_voted?: boolean;
  vote_option_id?: string;
  mentions?: string[];
  is_bookmarked?: boolean;
  poll?: TPoll;
  object_links?: string[];
};

export type TFeedItem = {
  source_type: "post" | "blog" | "product" | "event";
  source_id: string;
  likes_count: number;
  comment_count: number;
  shares: number;
  content: TFeedItemContent;
  comments?: TComment[];
  _id: string;
  author_id: string;
  author_type: string;
  circle_id?: string;
  created_at: string;
  edited_at?: string;
  reshare_pid?: string;
  tags?: string[];
  image?: string;
  is_liked?: boolean;
  is_bookmarked?: boolean;
  is_poll?: boolean;
  poll?: TPoll;
};

export type TFeedResponse = {
  items: TFeedItem[];
  total: number;
};

export type TCircleFeedItem = {
  _id: string;
  author_id: string;
  author_type: string;
  circle_id: string;
  content: string;
  object_links: string[];
  created_at: string;
  edited_at: string;
  tags: string[];
  likes: number;
  shares: number;
  reshare_pid: string;
  mentions: string[];
  is_poll: boolean;
  is_bookmarked: boolean;
  is_voted: boolean;
  vote_option_id: string;
  author_name: string;
  author_slug: string;
  author_pfp: string;
  author_pfp_dark: string;
  like_count: number;
  is_liked: boolean;
  comment_count: number;
  poll?: TPoll;
};

export type TCircleFeedResponse = {
  posts: TCircleFeedItem[];
  total: number;
  message: string;
};

export type TBookmarkResponse = {
  data: TPost[];
  message: string;
};

export type TAuthorPostResponse = {
  data: TPost[];
  total: number;
  message: string;
};

export type TPost = {
  _id: string;
  author_id: string;
  author_type: string;
  circle_id: string;
  content: string;
  object_links: string[];
  created_at: string;
  edited_at: string;
  tags: string[];
  likes: number;
  shares: number;
  reshare_pid: string;
  mentions: string[];
  is_poll: boolean;
  poll?: TPoll;
  is_bookmarked: boolean;
  is_voted?: boolean;
  vote_option_id?: string;
  author_name: string;
  author_slug: string;
  author_pfp: string;
  author_pfp_dark: string;
};

export type TPostResponse = {
  data: TPost;
  message: string;
};

export type TCirclePostResponse = {
  posts: TPost[];
  count: number;
  message: string;
};

type TTrendingHashtags = {
  tags: string;
  total: number;
};

type TPopularCircles = {
  circle_id: string;
  circle_name: string;
  logo_url: string;
  dark_logo_url: string;
  circle_slug: string;
  total_member: number;
};

export type TExplorePost = {
  source_type: "post";
  source_id: string;
  author_id: string;
  author_type: "user" | "circle";
  content: {
    author_name: string;
    author_pfp: string;
    author_slug: string;
    circle_id: string;
    content: string;
    is_bookmarked: boolean;
    is_poll: boolean;
    is_voted: boolean;
    likes: number;
    mentions: string[];
    object_links: string[];
    poll?: TPoll;
    reshare_pid: string;
    shares: number;
    tags: string[];
    vote_option_id: string;
  };
  created_at: string;
  likes_count: number;
  comment_count: number;
  is_liked: boolean;
};

export type TExploreResponse = {
  data: {
    trending_hashtags: TTrendingHashtags[];
    popular_circles: TPopularCircles[];
    trending_posts: TExplorePost[];
  };
};
