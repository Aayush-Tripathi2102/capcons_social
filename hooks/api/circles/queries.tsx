/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/api/circles/queries.tsx
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
  useQuery,
  UseQueryOptions,
} from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  CircleNotExistsError,
  UserNotExistsError,
} from "@/lib/errors/notFound";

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
import { profileQueryKeys } from "../profile";
import { fetchProfileById, fetchProfileBySlug } from "../profile/queries";

export const circleStandaloneKeys = {
  all: "circles",
  getUserCircleIds: "user-circle-ids",
  getUserCircles: "user-circles-v4",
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
    [circleStandaloneKeys.getProfileBySlug, { slug }] as const,
  getUserCircles: () => [circleStandaloneKeys.getUserCircles] as const,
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
export const fetchUserCircleIdsTest = async () => {
  const { data } = await apiRequest.get<TCircleMembershipRoleResponse>(
    API_ENDPOINTS.circles.roles,
  );
  return (data.roles || []).filter(Boolean);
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
    API_ENDPOINTS.circles.circleById(circleId),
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

export type TUserCircleWithProfile = Awaited<
  ReturnType<typeof fetchUserCircleIdsTest>
>[number] & {
  circleData: TCircleProfileResponse["data"] | null;
};

export const useGetUserCircleIds = () => {
  return useSuspenseQuery({
    queryKey: circleQueryKeys.getUserCircleIds(),
    queryFn: fetchUserCircleIds,
  });
};

export const useGetUserCircles = () => {
  const queryClient = useQueryClient();
  return useSuspenseQuery({
    queryKey: circleQueryKeys.getUserCircles(),
    queryFn: async () => {
      const roles = await fetchUserCircleIdsTest();

      await Promise.all(
        roles.map((role) =>
          queryClient.ensureQueryData({
            queryKey: circleQueryKeys.getProfile(role.circle_id),
            queryFn: () => fetchCircleProfile(role.circle_id),
            staleTime: 1000 * 60 * 5,
          }),
        ),
      );

      return roles;
    },
    select: (roles) => {
      return roles.map((role) => {
        const circleData = queryClient.getQueryData<TCircleProfileResponse>(
          circleQueryKeys.getProfile(role.circle_id),
        );

        return {
          ...role,
          circleData: circleData?.data ?? null,
        };
      });
    },
  });
};

export const useGetCirclesMini = (circleIds: string[]) => {
  return useSuspenseQuery({
    queryKey: circleQueryKeys.getMiniCircles(circleIds),
    queryFn: () => fetchMiniCircles(circleIds),
  });
};

export const useGetProfileAccordingToType = ({
  type,
  id,
  enabled = false,
}: {
  type: "circle" | "user";
  id: string;
  enabled?: boolean;
}) => {
  const queryKey =
    type === "circle"
      ? circleQueryKeys.getProfileBySlug(id)
      : profileQueryKeys.getBySlug(id);
  const queryFn =
    type === "circle"
      ? () => fetchCircleProfileBySlug(id)
      : () => fetchProfileBySlug(id);

  return useQuery({
    queryKey,
    queryFn: queryFn as () => Promise<
      TCircleProfileBySlugResponse | TProfileResponse
    >,
    enabled,
    throwOnError: (error) => {
      if (type === "user") {
        throw new UserNotExistsError();
      } else {
        throw new CircleNotExistsError();
      }
    },
    select: (data): TProfileAccordingToType => {
      if (type === "circle") {
        const circle = (data as TCircleProfileBySlugResponse).data;
        return {
          pfp_url: circle?.logo_url,
          cover_url: circle?.cover_image_url,
          slug: circle?.slug,
          name: circle?.circle_name,
          description: circle?.description || "",
          members_count: circle?.member_count || 0,
          total_post: circle?.total_posts,
          tagline: circle?.tagline,
          genre: circle?.genre,
          data: data,
          friend_count: null,
          follower_count: null,
          is_following: null,
          id: circle?._id,
        };
      }
      const profile = (data as TProfileResponse).data;
      return {
        pfp_url: profile?.pfp_url,
        cover_url: profile?.cover_url,
        slug: profile?.userslug,
        name: profile?.name,
        description: profile?.description || "",
        members_count: profile?.friend_count,
        total_post: profile?.post_count,
        tagline: null,
        genre: null,
        data: data,
        id: profile?._id,
        friend_count: profile?.friend_count,
        follower_count: profile?.follower_count,
        is_following: profile?.is_following,
      };
    },
  });
};

export const useGetProfileAccordingToTypeById = ({
  type,
  id,
  enabled = false,
}: {
  type: "circle" | "user";
  id: string;
  enabled?: boolean;
}) => {
  const queryKey =
    type === "circle"
      ? circleQueryKeys.getProfile(id)
      : profileQueryKeys.getById(id);
  const queryFn =
    type === "circle"
      ? () => fetchCircleProfile(id)
      : () => fetchProfileById(id);

  return useQuery({
    queryKey,
    queryFn: queryFn as () => Promise<
      TCircleProfileBySlugResponse | TProfileResponse
    >,
    enabled,
    throwOnError: (error) => {
      if (type === "user") {
        throw new UserNotExistsError();
      } else {
        throw new CircleNotExistsError();
      }
    },
    select: (data): TProfileAccordingToType => {
      if (type === "circle") {
        const circle = (data as TCircleProfileBySlugResponse).data;
        return {
          pfp_url: circle?.logo_url,
          cover_url: circle?.cover_image_url,
          slug: circle?.slug,
          name: circle?.circle_name,
          description: circle?.description || "",
          members_count: circle?.member_count || 0,
          total_post: circle?.total_posts,
          tagline: circle?.tagline,
          genre: circle?.genre,
          data: data,
          friend_count: null,
          follower_count: null,
          id: circle?._id,
          is_following: null,
        };
      }
      const profile = (data as TProfileResponse).data;
      return {
        pfp_url: profile?.pfp_url,
        cover_url: profile?.cover_url,
        slug: profile?.userslug,
        name: profile?.name,
        description: profile?.description || "",
        members_count: profile?.friend_count,
        total_post: profile?.post_count,
        tagline: null,
        genre: null,
        data: data,
        friend_count: profile?.friend_count,
        follower_count: profile?.follower_count,
        id: profile?._id,
        is_following: profile?.is_following,
      };
    },
  });
};

export const useGetCircleProfile = (
  { id, enabled = true }: { id?: string; enabled?: boolean },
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
  const activeCircleId = id ?? localStorageService.getActiveWorkspaceId() ?? "";

  return useQuery({
    queryKey: circleQueryKeys.getProfile(activeCircleId),
    queryFn: () => fetchCircleProfile(activeCircleId),
    enabled: enabled,
    select: (res): TCircleProfileUI => {
      const circle = res.data;
      return {
        id: circle?._id,
        name: circle?.circle_name,
        slug: circle?.slug,
        tagline: circle?.profile?.tagline || "",
        description: circle?.profile?.description || "",
        profile_picture: circle?.profile?.logo_url || "",
        cover_image: circle?.profile?.cover_image_url || "",
        cover_video: circle?.profile?.cover_video_url,
        circle_type: circle?.privacy_level === 0 ? "public" : "private",
        language: circle?.language || "",
        createdAt: circle?.created_at
          ? new Date(circle?.created_at).toLocaleDateString("en-GB")
          : "Unknown",
        followers_count: circle?.members?.length || 0,
        posts_count: 0,
        website: circle?.website,
        color_1_hex: circle?.profile?.color_1_hex,
        dark_color_1_hex: circle?.profile?.dark_color_1_hex,
        domain_type: circle?.profile?.domain_type,
        genre: circle?.profile?.genre,
        estimated_community_size: circle?.profile?.estimated_community_size,
        members: [],
      };
    },
    ...options,
  });
};

export const useGetCircleProfileBySlug = (
  { slug, enabled }: { slug: string; enabled: boolean },
  options: Omit<
    UseQueryOptions<
      TCircleProfileBySlugResponse,
      Error,
      TCircleProfileUI,
      ReturnType<typeof circleQueryKeys.getProfileBySlug>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: circleQueryKeys.getProfileBySlug(slug),
    queryFn: () => fetchCircleProfileBySlug(slug),
    enabled,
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
        circle_type: circle.privacy === "public" ? "public" : "private",
        language: circle.language || "",
        createdAt: circle.created_at
          ? new Date(circle.created_at).toLocaleDateString("en-GB")
          : "Unknown",
        followers_count: circle.member_count || 0,
        posts_count: 0,
        website: circle.website,
        color_1_hex: circle.color_1_hex,
        dark_color_1_hex: circle.dark_color_1_hex,
        domain_type: circle.domain_type,
        circle_request_status: circle.circle_request_status,
        genre: circle.genre,
        estimated_community_size: circle.estimated_community_size,
        members: [],
      };
    },
    ...options,
  });
};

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
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Profile Updated",
        text: "Your Profile data updated successfully.",
      });

      const circleId = localStorageService.getActiveWorkspaceId();
      if (circleId) {
        queryClient.setQueryData(
          circleQueryKeys.getProfile(circleId),
          (oldData: TCircleProfileResponse | undefined) => {
            if (!oldData) return oldData;
            const p = variables.payload;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                circle_name: p.name ?? oldData.data.circle_name,
                website: p.website ?? oldData.data.website,
                language: p.language ?? oldData.data.language,
                profile: {
                  ...oldData.data.profile,
                  tagline: p.tag_line ?? oldData.data.profile.tagline,
                  location: p.location ?? oldData.data.profile.location,
                  description:
                    p.description ?? oldData.data.profile.description,
                  color_1_hex:
                    p.brand_color_hex ?? oldData.data.profile.color_1_hex,
                  dark_color_1_hex:
                    p.dark_brand_color_hex ??
                    oldData.data.profile.dark_color_1_hex,
                  logo_url: p.logo_url ?? oldData.data.profile.logo_url,
                  dark_logo_url:
                    p.dark_logo_url ?? oldData.data.profile.dark_logo_url,
                  cover_image_url:
                    p.cover_image_url ?? oldData.data.profile.cover_image_url,
                  cover_video_url:
                    p.cover_video_url ?? oldData.data.profile.cover_video_url,
                  typography: p.typography ?? oldData.data.profile.typography,
                },
              },
            };
          },
        );
      }

      const slug = localStorageService.getActiveCircleSlug();
      if (slug) {
        queryClient.setQueryData(
          circleQueryKeys.getProfileBySlug(slug),
          (oldData: TCircleProfileBySlugResponse | undefined) => {
            if (!oldData) return oldData;
            const p = variables.payload;
            return {
              ...oldData,
              data: {
                ...oldData.data,
                circle_name: p.name ?? oldData.data.circle_name,
                website: p.website ?? oldData.data.website,
                language: p.language ?? oldData.data.language,
                tagline: p.tag_line ?? oldData.data.tagline,
                location: p.location ?? oldData.data.location,
                description: p.description ?? oldData.data.description,
                color_1_hex: p.brand_color_hex ?? oldData.data.color_1_hex,
                dark_color_1_hex:
                  p.dark_brand_color_hex ?? oldData.data.dark_color_1_hex,
                logo_url: p.logo_url ?? oldData.data.logo_url,
                dark_logo_url: p.dark_logo_url ?? oldData.data.dark_logo_url,
                cover_image_url:
                  p.cover_image_url ?? oldData.data.cover_image_url,
                cover_video_url:
                  p.cover_video_url ?? oldData.data.cover_video_url,
                typography: p.typography ?? oldData.data.typography,
              },
            };
          },
        );
      }
    },
  });
};
