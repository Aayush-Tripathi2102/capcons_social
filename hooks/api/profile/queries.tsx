// hooks/api/profile/queries.tsx
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import {
  TProfileResponse,
  TProfileUI,
  TUpdatePfpDTO,
  TUpdateProfileDTO,
} from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const profileStandaloneKeys = {
  all: "profile",
  getSelf: "get-profile-self",
} as const;

export const profileQueryKeys = {
  getSelf: () => [profileStandaloneKeys.getSelf] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchSelfProfile = async (): Promise<TProfileResponse> => {
  const { data } = await apiRequest.get<TProfileResponse>(
    API_ENDPOINTS.profile.self,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetProfile = (
  options: Omit<
    UseSuspenseQueryOptions<
      TProfileResponse,
      Error,
      TProfileUI,
      ReturnType<typeof profileQueryKeys.getSelf>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useSuspenseQuery({
    queryKey: profileQueryKeys.getSelf(),
    queryFn: fetchSelfProfile,
    select: (res): TProfileUI => {
      const profile = res.data;
      return {
        id: profile._id,
        name: profile.name,
        username: profile.userslug,
        bio: profile.description || "No bio provided",
        profile_picture: profile.pfp_url,
        posts_count: 0, // Placeholder as in original code
        followers_count: profile.friend_count,
        following_count: profile.circle_count,
        slug: profile.userslug,
        story: profile.story,
        category: profile.category,
        designation: profile.designation,
        business_url: profile.business_url,
        youtube: profile.youtube,
        instagram: profile.instagram,
        xlink: profile.xlink,
        education: profile.education,
        experience: profile.experience,
        pronouns: profile.pronouns,
        gender: profile.gender,
        onboarding_step: profile.onboarding_step,
        dob: profile.dob,
        interests: profile.interests,
        color_card_id: profile.color_card_id,
        is_profile_private: profile.is_profile_private,
        post_count: profile.post_count,
        invitation_count: profile.invitation_count,
        conn_status: profile.conn_status,
      };
    },
    ...options,
  });
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const updateProfileFn = async (
  payload: TUpdateProfileDTO,
): Promise<TProfileResponse> => {
  const { data } = await apiRequest.put<TProfileResponse>(
    API_ENDPOINTS.profile.update,
    payload,
  );
  return data;
};

export const updatePfpFn = async (
  payload: TUpdatePfpDTO,
): Promise<TProfileResponse> => {
  const { data } = await apiRequest.put<TProfileResponse>(
    API_ENDPOINTS.profile.updatePfp,
    payload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: TUpdateProfileDTO | TUpdatePfpDTO) => {
      if ("img_url" in variables) {
        return updatePfpFn(variables);
      }
      return updateProfileFn(variables);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [profileStandaloneKeys.all] });
    },
  });
};
