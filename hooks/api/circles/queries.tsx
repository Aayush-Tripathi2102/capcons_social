// hooks/api/circles/queries.tsx
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
  useQuery,
  UseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { localStorageService } from "@/lib/localStorage";
import { createNotification } from "@/components/notifications/notifications";
import type { TApiBaseResponse } from "@/hooks/api/shared/types";
import type { TProfileResponse } from "../profile/types";
import {
  TCircleProfileResponse,
  TCircleProfileUI,
  TCreateCircleDTO,
  TMiniCircle,
  TMiniCircleResponse,
  TCircleMembershipRoleResponse,
  TUpdateCircleProfileDTO,
  TProfileAccordingToType,
  TCircleProfileBySlugResponse,
} from "./types";
import { queryKeys } from "@/lib/query-keys";
import { profileQueryKeys } from "../profile";
import { fetchProfileBySlug, fetchSelfProfile } from "../profile/queries";

export const circleStandaloneKeys = {
  all: "circles",
  getUserCircleIds: "user-circle-ids",
  getMiniCircles: "circles-mini",
  getProfile: "circle-profile",
  getProfileBySlug: "circle-profile-by-slug",
} as const;

export const circleQueryKeys = {
  getUserCircleIds: () => [circleStandaloneKeys.getUserCircleIds] as const,
  getMiniCircles: (circleIds: string[]) =>
    [circleStandaloneKeys.getMiniCircles, { circleIds }] as const,
  getProfile: (circleId: string) =>
    [circleStandaloneKeys.getProfile, { circleId }] as const,
  getProfileBySlug: (slug: string) =>
    [circleStandaloneKeys.getProfile, { slug }] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchUserCircleIds = async () => {
  const { data } = await apiRequest.get<TCircleMembershipRoleResponse>(
    API_ENDPOINTS.circles.roles,
  );
  return (data.roles || [])
    .filter((role) => role.hierarchy === 0)
    .filter(Boolean);
};

export const fetchMiniCircles = async (
  circleIds: string[],
): Promise<TMiniCircle[]> => {
  if (circleIds.length === 0) return [];
  const { data } = await apiRequest.get<TMiniCircleResponse>(
    API_ENDPOINTS.circles.mini(circleIds.join(",")),
  );
  return data.circles || [];
};

export const fetchCircleProfile = async (
  circleId: string,
): Promise<TCircleProfileResponse> => {
  const { data } = await apiRequest.get<TCircleProfileResponse>(
    API_ENDPOINTS.circles.profile(circleId),
  );
  return data;
};

export const fetchCircleProfileBySlug = async (
  slug: string,
): Promise<TCircleProfileBySlugResponse> => {
  const { data } = await apiRequest.get<TCircleProfileBySlugResponse>(
    API_ENDPOINTS.circles.profileBySlug(slug),
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetUserCircleIds = () => {
  return useSuspenseQuery({
    queryKey: circleQueryKeys.getUserCircleIds(),
    queryFn: fetchUserCircleIds,
  });
};

export const useGetCirclesMini = (circleIds: string[]) => {
  return useSuspenseQuery({
    queryKey: circleQueryKeys.getMiniCircles(circleIds),
    queryFn: () => fetchMiniCircles(circleIds),
  });
};


export const useGetProfileAccordingToType = ({type, id, enabled=false}: {type: "circle" | "user", id: string, enabled?: boolean}) => {
    const queryKey = type === "circle" ? circleQueryKeys.getProfileBySlug(id) : profileQueryKeys.getBySlug(id);
    const queryFn = type === "circle" ? () => fetchCircleProfileBySlug(id) : () => fetchProfileBySlug(id);

    return useQuery({
      queryKey,
      queryFn: queryFn as () => Promise<
        TCircleProfileBySlugResponse | TProfileResponse
      >,
      enabled,
      select: (data): TProfileAccordingToType => {
        if (type === "circle") {
          const circle = (data as TCircleProfileBySlugResponse).data;
          return {
            pfp_url: circle?.profile?.logo_url,
            cover_url: circle?.profile?.cover_image_url,
            slug: circle?.slug,
            name: circle?.circle_name,
            description: circle?.profile?.description || "",
            members_count: circle?.members?.length,
            total_post: 0,
            tagline: circle?.profile?.tagline,
            genre: circle?.profile?.genre,
            id: circle?._id,
          };
        }
        const profile = (data as TProfileResponse).data;
        return {
          pfp_url: profile?.pfp_url,
          cover_url: null,
          slug: profile?.userslug,
          name: profile?.name,
          description: profile?.description || "",
          members_count: profile?.friend_count,
          total_post: profile?.post_count,
          tagline: null,
          genre: null,
          id: profile?._id,
        };
      },
    });
  }

export const useGetCircleProfile = (
  options: Omit<
    UseSuspenseQueryOptions<
      TCircleProfileResponse,
      Error,
      TCircleProfileUI,
      ReturnType<typeof circleQueryKeys.getProfile>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  const activeCircleId = localStorageService.getActiveWorkspaceId() ?? "";

  return useSuspenseQuery({
    queryKey: circleQueryKeys.getProfile(activeCircleId),
    queryFn: () => fetchCircleProfile(activeCircleId),
    select: (res): TCircleProfileUI => {
      const circle = res.data;
      return {
        id: circle._id,
        name: circle.circle_name,
        slug: circle.slug,
        tagline: circle.tagline || "",
        description: circle.description || "",
        profile_picture: circle.logo_url || "",
        cover_image: circle.cover_image_url || "",
        cover_video: circle.cover_video_url,
        circle_type: circle.privacy || "",
        language: circle.language || "",
        createdAt: circle.created_at
          ? new Date(circle.created_at).toLocaleDateString("en-GB")
          : "Unknown",
        followers_count: circle.member_count || 0,
        posts_count: circle.total_posts || 0,
        website: circle.website,
        color_1_hex: circle.color_1_hex,
        dark_color_1_hex: circle.dark_color_1_hex,
        domain_type: circle.domain_type,
        genre: circle.genre,
        estimated_community_size: circle.estimated_community_size,
        members: circle.members || [],
      };
    },
    ...options,
  });
};
// export const useGetCircleProfileBySlug = (
//   {slug, enabled}: {slug: string, enabled: boolean},
//   options: Omit<
//     UseQueryOptions<
//       TCircleProfileBySlugResponse,
//       Error,
//       TCircleProfileUI,
//       ReturnType<typeof circleQueryKeys.getProfileBySlug>
//     >,
//     "queryKey" | "queryFn"
//   > = {},
// ) => {

//   return useQuery({
//     queryKey: circleQueryKeys.getProfileBySlug(slug),
//     queryFn: () => fetchCircleProfileBySlug(slug),
//     enabled,
//     select: (res): TCircleProfileUI => {
//       const circle = res.data;
//       return {
//         id: circle._id,
//         name: circle.circle_name,
//         slug: circle.slug,
//         tagline: circle.profile.tagline || "",
//         description: circle.profile.description || "",
//         profile_picture: circle.profile.logo_url || "",
//         cover_image: circle.profile.cover_image_url || "",
//         cover_video: circle.profile.cover_video_url,
//         circle_type: circle.privacy_level || 0,
//         language: circle.language || "",
//         createdAt: circle.created_at
//           ? new Date(circle.created_at).toLocaleDateString("en-GB")
//           : "Unknown",
//         followers_count: circle.members?.length || 0,
//         posts_count: 0,
//         website: circle.website,
//         color_1_hex: circle.profile.color_1_hex,
//         dark_color_1_hex: circle.profile.dark_color_1_hex,
//         domain_type: circle.profile.domain_type,
//         genre: circle.profile.genre,
//         estimated_community_size: circle.profile.estimated_community_size,
//         members: circle.members || [],
//       };
//     },
//     ...options,
//   });
// };


/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const createCircleFn = async (
  payload: TCreateCircleDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.circles.create(),
    payload,
  );
  return data;
};

export const updateCircleProfileFn = async ({
  payload,
  section,
}: {
  payload: TUpdateCircleProfileDTO;
  section: string;
}): Promise<TApiBaseResponse> => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    API_ENDPOINTS.circles.section(circleId, section),
    payload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useCreateCircle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCircleFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: [circleStandaloneKeys.getUserCircleIds],
      });
    },
  });
};

export const useUpdateCircleProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCircleProfileFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Profile Updated",
        text: "Your Profile data updated successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: [circleStandaloneKeys.getProfile],
      });
    },
  });
};
