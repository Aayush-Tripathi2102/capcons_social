// hooks/api/profile/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

/* -------------------------------------------------------------------------- */
/*                               Request DTOs                                 */
/* -------------------------------------------------------------------------- */

export type TUpdateProfileDTO = {
  name?: string;
  username?: string;
  pronouns?: string;
  gender?: string;
  description?: string;
  story?: string;
  category?: string;
  designation?: string;
  business_url?: string;
  youtube?: string;
  instagram?: string;
  xlink?: string;
  education?: {
    degree_name?: string;
    university?: string;
    start_year?: number;
    end_year?: number;
  };
  experience?: {
    company?: string;
    company_role?: string;
    start_year?: number;
    end_year?: number;
    is_current?: boolean;
  };
};

export type TUpdateCoverImageDTO = {
  img_url: string;
};

export type TUpdatePfpDTO = {
  img_url: string;
};

export interface TUpdateStep1 {
  dob: string;
  description: string;
  username: string;
}
export interface TUpdateStep2 {
  interests: string[];
}
/* -------------------------------------------------------------------------- */
/*                               Response Types                               */
/* -------------------------------------------------------------------------- */

export type TProfile = {
  _id: string;
  name: string;
  userslug: string;
  description?: string;
  pfp_url: string;
  friend_count: number;
  circle_count: number;
  story?: string;
  category?: string;
  designation?: string;
  business_url?: string;
  youtube?: string;
  instagram?: string;
  xlink?: string;
  education?: {
    degree_name: string;
    university: string;
    start_year: number;
    end_year: number;
  };
  experience?: {
    company: string;
    company_role: string;
    start_year: number;
    end_year: number;
    is_current: boolean;
  };
  pronouns?: string;
  gender?: string;
  cover_url: string;
  dob: string;
  interests: string[] | null;
  color_card_id: string;
  is_profile_private: boolean;
  post_count: number;
  invitation_count: number;
  conn_status: number;
  onboarding_step: 0 | 1 | 2 | 3 | 4;
  follower_count: number;
  is_following: boolean;
};

export type TProfileResponse = TApiBaseResponse & {
  data: TProfile;
};

export type TProfileByUserslugResponse = {
  data: TProfile;
  message: string;
  userId: string;
};

/* -------------------------------------------------------------------------- */
/*                               UI TYPES                                     */
/* -------------------------------------------------------------------------- */

export type TProfileUI = {
  id: string;
  name: string;
  username: string;
  bio: string;
  profile_picture: string;
  posts_count: number;
  followers_count: number;
  following_count: number;
  slug: string;
  pronouns?: string;
  gender?: string;
  story?: string;
  category?: string;
  designation?: string;
  business_url?: string;
  youtube?: string;
  instagram?: string;
  xlink?: string;
  education?: {
    degree_name: string;
    university: string;
    start_year: number;
    end_year: number;
  };
  experience?: {
    company: string;
    company_role: string;
    start_year: number;
    end_year: number;
    is_current: boolean;
  };
  dob: string;
  circle_count: number;
  interests: string[] | null;
  color_card_id: string;
  is_profile_private: boolean;
  post_count: number;
  invitation_count: number;
  conn_status: number;
  onboarding_step: 0 | 1 | 2 | 3 | 4;
};
