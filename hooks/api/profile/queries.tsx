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
  TUpdateStep1,
  TUpdateStep2,
} from "./types";
import { localStorageService } from "@/lib/localStorage";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const profileStandaloneKeys = {
  all: "profile",
  getSelf: "get-profile-self",
} as const;

export const profileQueryKeys = {
  getSelf: (userId: string) => [profileStandaloneKeys.getSelf, userId] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchSelfProfile = async (
  userId: string,
): Promise<TProfileResponse> => {
  const { data } = await apiRequest.get<TProfileResponse>(
    API_ENDPOINTS.profile.user(userId),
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
  const userId = localStorageService.getActiveUserId() ?? "";
  return useSuspenseQuery({
    queryKey: profileQueryKeys.getSelf(userId),
    queryFn: () => fetchSelfProfile(userId),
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
        circle_count: profile.circle_count,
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
  const endpoint = API_ENDPOINTS.profile.update;
  console.log(endpoint);

  const { data } = await apiRequest.put<TProfileResponse>(endpoint, payload);
  return data;
};

export const updateStep1Fn = async (
  payload: TUpdateStep1,
): Promise<TUpdateStep1> => {
  const endpoint = API_ENDPOINTS.profile.username;
  console.log(endpoint);

  const { data } = await apiRequest.put<TUpdateStep1>(endpoint, payload);
  return data;
};

export const updateStep2Fn = async (
  payload: TUpdateStep2,
): Promise<TUpdateStep2> => {
  const endpoint = API_ENDPOINTS.profile.interests;
  console.log(endpoint);

  const { data } = await apiRequest.patch<TUpdateStep2>(endpoint, payload);
  return data;
};

// Step-3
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

export const useUpdadeStep1 = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStep1Fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [profileStandaloneKeys.all] });
    },
  });
};

export const useUpdadeStep2 = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateStep2Fn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [profileStandaloneKeys.all] });
    },
  });
};


