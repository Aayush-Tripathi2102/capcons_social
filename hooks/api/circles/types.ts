// hooks/api/circles/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TMemberData {
  _id: string;
  user_name: string;
  name: string;
  pfp_url: string;
}

export interface TCircleProfile {
  _id: string;
  circle_name: string;
  slug: string;
  tagline: string;
  description: string;
  logo_url: string;
  dark_logo_url: string;
  cover_image_url: string;
  cover_video_url: string;
  location: string;
  domain_type: string;
  genre: string;
  estimated_community_size: number;
  website: string;
  currency: string;
  language: string;
  privacy: string;
  member_count: number;
  members: TMemberData[];
  total_posts: number;
  owner_name: string;
  created_at: string;
  color_1_hex: string;
  dark_color_1_hex: string;
  typography: string;
}

export interface TCircleProfileResponse extends TApiBaseResponse {
  data: TCircleProfile;
}

export interface TProfileAccordingToType {
  pfp_url: string;
  cover_url: string | null;
  slug: string;
  name: string;
  description: string;
  members_count: number | null;
  total_post: number | null;
  tagline: string | null;
  genre: string | null;
  id: string;
}

export interface TCircleProfileUI {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  profile_picture: string;
  cover_image: string;
  cover_video?: string;
  circle_type: string;
  language: string;
  createdAt: string;
  followers_count: number;
  posts_count: number;
  website: string;
  color_1_hex: string;
  dark_color_1_hex: string;
  domain_type: string;
  genre: string;
  estimated_community_size: number;
  members: TMemberData[];
}

export interface TMiniCircle {
  circle_id: string;
  circle_name: string;
  logo_url: string;
  dark_logo_url: string;
  brand_color: string;
  dark_brand_color: string;
  currency: string;
}

export interface TMiniCircleResponse {
  circles: TMiniCircle[];
}

export interface TCircleMembershipRole {
  hierarchy: number;
  circle_id: string;
}

export interface TCircleMembershipRoleResponse {
  roles: TCircleMembershipRole[];
}

export interface TCreateCircleDTO {
  name: string;
  circle_type: "public" | "private" | "protected";
  brand_color: string;
  genre: string;
}

export interface TUpdateCircleProfileDTO {
  name?: string;
  tag_line?: string;
  location?: string;
  description?: string;
  website?: string;
  country?: string;
  brand_color_hex?: string;
  dark_brand_color_hex?: string;
  logo_url?: string;
  dark_logo_url?: string;
  cover_image_url?: string;
  cover_video_url?: string;
  language?: string;
  typography?: string;
}
