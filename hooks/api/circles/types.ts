/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/api/circles/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";
import { TProfileUI, TProfileResponse } from "../profile/types";

export interface TMemberData {
  _id: string;
  user_name: string;
  name: string;
  pfp_url: string;
}

export interface TCircleProfileDetails {
  color_1_hex: string;
  dark_color_1_hex: string;
  description: string;
  tagline: string;
  logo_url: string;
  dark_logo_url: string;
  cover_image_url: string;
  cover_video_url: string;
  location: string;
  domain_type: string;
  genre: string;
  estimated_community_size: number;
  typography: string;
  goal: string;
  revenue: string;
}

export interface TCircleSocial {
  email: string;
  instagram: string;
  youtube: string;
  xlink: string;
}

export interface TCircleIntegrationGA4 {
  property_id: string;
  google_id: string;
  gtm_id: string;
  rtoken: string;
  atoken: string;
}

export interface TCircleIntegrationGokwik {
  env: string;
  merchant_id: string;
  secret: string;
  api_secret: string;
  app_id: string;
}

export interface TCircleIntegrationMoengage {
  app_id: string;
  cluster: string;
  debug_logs: number;
}

export interface TCircleIntegrationShipway {
  account_no: string;
  pass: string;
}

export interface TCircleIntegration {
  sendgrid_api: string;
  ga4: TCircleIntegrationGA4;
  meta_pixel_id: string;
  stripe_secret: string;
  stripe_webhook_secret: string;
  razorpay_key: string;
  razorpay_salt: string;
  payu_key: string;
  payu_salt: string;
  gokwik: TCircleIntegrationGokwik;
  moengage: TCircleIntegrationMoengage;
  shipway: TCircleIntegrationShipway;
}

export interface TCircleProfile {
  _id: string;
  circle_name: string;
  slug: string;
  profile: TCircleProfileDetails;
  store: any | null;
  social: TCircleSocial;
  interest: any | null;
  website: string;
  is_enterprise: boolean;
  integration: TCircleIntegration;
  members: string[];
  privacy_level: number;
  billing_id: string;
  payables: any | null;
  currency: string;
  language: string;
  created_at: string;
}

export interface TCircleProfileResponse extends TApiBaseResponse {
  data: TCircleProfile;
}

export interface TCircleProfileBySlugResponse {
  data: {
    _id: string;
    color_1_hex: string;
    dark_color_1_hex: string;
    description: string;
    tagline: string;
    logo_url: string;
    dark_logo_url: string;
    cover_image_url: string;
    cover_video_url: string;
    location: string;
    domain_type: string;
    genre: string;
    estimated_community_size: number;
    typography: string;
    goal: string;
    revenue: string;
    circle_name: string;
    slug: string;
    website: string;
    currency: string;
    language: string;
    privacy: string;
    member_count: number;
    members: [
      {
        _id: string;
        user_name: string;
        name: string;
        pfp_url: string;
      },
    ];
    total_posts: number;
    circle_request_status?: 0 | 1 | 2 | 3;
    owner_name: string;
    created_at: string;
    is_store: boolean;
  };
  message: string;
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
  data: TCircleProfileBySlugResponse | TProfileResponse;
  friend_count: number | null;
  follower_count: number | null;
  is_following?: boolean | null;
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
  circle_request_status?: 0 | 1 | 2 | 3;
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
  circle_id: string;
  hierarchy: number;
  permissions: string[];
  role_name: string;
  _id: string;
}

export interface TCircleMembershipRoleResponse {
  roles: TCircleMembershipRole[];
  message: string;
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
