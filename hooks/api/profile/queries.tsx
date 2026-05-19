// hooks/api/profile/queries.tsx
import {
  useMutation,
  useQueryClient,
  useQuery,
  UseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import {
  TProfileByUserslugResponse,
  TProfileResponse,
  TProfileUI,
  TUpdateCoverImageDTO,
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
  getBySlug: "get-profile-by-slug",
  getById: "get-profile-by-id",
} as const;

export const profileQueryKeys = {
  getSelf: (userId: string) => [profileStandaloneKeys.getSelf, userId] as const,
  getBySlug: (slug: string) => [profileStandaloneKeys.getBySlug, slug] as const,
  getById: (userId: string) => [profileStandaloneKeys.getById, userId] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchProfileById = async (
  userId: string,
): Promise<TProfileResponse> => {
  const { data } = await apiRequest.get<TProfileResponse>(
    API_ENDPOINTS.profile.user(userId),
  );
  return data;
};

export const fetchSelfProfile = async (): Promise<TProfileResponse> => {
  const { data } = await apiRequest.get<TProfileResponse>(
    API_ENDPOINTS.profile.self,
  );
  return data;
};

export const fetchProfileBySlug = async (
  slug: string,
): Promise<TProfileByUserslugResponse> => {
  const { data } = await apiRequest.get<TProfileByUserslugResponse>(
    API_ENDPOINTS.profile.userBySlug(slug),
  );
  return data;
};

export const changeCoverImage = async (
  payload: TUpdateCoverImageDTO,
): Promise<TProfileResponse> => {
  const { data } = await apiRequest.put<TProfileResponse>(
    API_ENDPOINTS.profile.changeCoverImage,
    payload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetProfile = (
  options: Omit<
    UseQueryOptions<
      TProfileResponse,
      Error,
      TProfileUI,
      ReturnType<typeof profileQueryKeys.getSelf>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  const userId = localStorageService.getActiveUserId() ?? "";
  return useQuery({
    queryKey: profileQueryKeys.getSelf(userId),
    queryFn: async () => {
      const result = await fetchSelfProfile();
      if (result.data?.userslug) {
        localStorageService.setActiveUserUserslug(result.data.userslug);
      }
      return result;
    },
    enabled: !!userId,
    select: (res): TProfileUI => {
      const profile = res.data;
      return {
        id: profile._id,
        name: profile.name,
        username: profile.userslug,
        bio: profile.description || "No bio provided",
        profile_picture: profile.pfp_url,
        posts_count: 0,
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
export const useGetProfileById = (
  userId: string,
  options: Omit<
    UseQueryOptions<
      TProfileResponse,
      Error,
      TProfileUI,
      ReturnType<typeof profileQueryKeys.getById>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: profileQueryKeys.getById(userId),
    queryFn: async () => {
      const result = await fetchProfileById(userId);
      return result;
    },
    enabled: !!userId,
    select: (res): TProfileUI => {
      const profile = res.data;
      return {
        id: profile._id,
        name: profile.name,
        username: profile.userslug,
        bio: profile.description || "No bio provided",
        profile_picture: profile.pfp_url,
        posts_count: 0,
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

export const useGetProfileBySlug = (
  {
    slug,
    enabled,
  }: {
    slug: string;
    enabled: boolean;
  },
  options: Omit<
    UseQueryOptions<
      TProfileByUserslugResponse,
      Error,
      TProfileUI,
      ReturnType<typeof profileQueryKeys.getBySlug>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: profileQueryKeys.getBySlug(slug),
    queryFn: () => fetchProfileBySlug(slug),
    enabled: enabled,
    select: (res): TProfileUI => {
      const profile = res.data;
      return {
        id: profile._id,
        name: profile.name,
        username: profile.userslug,
        bio: profile.description || "",
        profile_picture: profile.pfp_url,
        posts_count: 0,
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

  const { data } = await apiRequest.put<TProfileResponse>(endpoint, payload);
  return data;
};

export const updateStep1Fn = async (
  payload: TUpdateStep1,
): Promise<TUpdateStep1> => {
  const endpoint = API_ENDPOINTS.profile.username;

  const { data } = await apiRequest.put<TUpdateStep1>(endpoint, payload);
  return data;
};

export const updateStep2Fn = async (
  payload: TUpdateStep2,
): Promise<TUpdateStep2> => {
  const endpoint = API_ENDPOINTS.profile.interests;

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

    onSuccess: (data, variables) => {
      const userId = localStorageService.getActiveUserId();
      const slug = localStorageService.getActiveUserUserslug();

      // Update self profile cache
      if (userId) {
        queryClient.setQueryData(
          profileQueryKeys.getSelf(userId),
          (oldData: TProfileResponse | undefined) => {
            if (!oldData) return oldData;

            return {
              ...oldData,
              data: {
                ...oldData.data,
                ...variables,
              },
            };
          },
        );
      }

      // Update slug profile cache
      if (slug) {
        queryClient.setQueryData(
          profileQueryKeys.getBySlug(slug),
          (oldData: TProfileByUserslugResponse | undefined) => {
            if (!oldData) return oldData;

            return {
              ...oldData,
              data: {
                ...oldData.data,
                ...variables,
              },
            };
          },
        );
      }

      // optional refetch
      queryClient.invalidateQueries({
        queryKey: [profileStandaloneKeys.getSelf],
      });

      queryClient.invalidateQueries({
        queryKey: [profileStandaloneKeys.getBySlug],
      });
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

export const useChangeCoverImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: changeCoverImage,
    onSuccess: (data, variables) => {
      const slug = localStorageService.getActiveUserUserslug();
      if (slug) {
        queryClient.setQueryData(
          profileQueryKeys.getBySlug(slug),
          (oldData: TProfileByUserslugResponse | undefined) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                cover_url: variables.img_url,
              },
            };
          },
        );
      }

      const userId = localStorageService.getActiveUserId();
      if (userId) {
        queryClient.setQueryData(
          profileQueryKeys.getSelf(userId),
          (oldData: TProfileResponse | undefined) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                cover_url: variables.img_url,
              },
            };
          },
        );
      }
    },
  });
};

export const useChangeProfileImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updatePfpFn,
    onSuccess: (data, variables) => {
      const slug = localStorageService.getActiveUserUserslug();
      if (slug) {
        queryClient.setQueryData(
          profileQueryKeys.getBySlug(slug),
          (oldData: TProfileByUserslugResponse | undefined) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                pfp_url: variables.img_url,
              },
            };
          },
        );
      }

      const userId = localStorageService.getActiveUserId();
      if (userId) {
        queryClient.setQueryData(
          profileQueryKeys.getSelf(userId),
          (oldData: TProfileResponse | undefined) => {
            if (!oldData) return oldData;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                pfp_url: variables.img_url,
              },
            };
          },
        );
      }
    },
  });
};
