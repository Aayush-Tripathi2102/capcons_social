/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/api/user/queries.tsx
import { useQuery, type UseQueryOptions } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type {
  TServerConfigResponse,
  TServerConfig,
  TUserCirclesList,
  TUserAccountConfigResponse,
  TUserCirclesResponse,
  TFriendListResponse,
  TFriendListRequest,
} from "./types";
import { NotFoundError } from "@/lib/errors/notFound";
import { localStorageService } from "@/lib/localStorage";
import { fetchProfileById } from "../profile/queries";
import type { TProfileUI } from "../profile/types";

export const CapconsDashboardKeys = {
  getServerConfig: "server-config",
  getUserCirclesList: "circles-list",
  getFriendList: "friend-list",
};

export const dashboardQueryKeys = {
  serverConfig: () => [CapconsDashboardKeys.getServerConfig] as const,
  getUsersCirclList: () => [CapconsDashboardKeys.getUserCirclesList],
  getFriendList: (userId: string) => [
    CapconsDashboardKeys.getFriendList,
    userId,
  ],
};

export const userQueryKeys = {
  account: () => ["user", "account"] as const,
  circles: () => ["user", "circles"] as const,
};

/* -------------------------------------------------------------------------- */
/*                                Fetch Functions                             */
/* -------------------------------------------------------------------------- */

export const fetchServerConfig = async (): Promise<TServerConfig> => {
  try {
    const { data } = await apiRequest.get<TServerConfigResponse>(
      API_ENDPOINTS.auth.userDetails,
      { withCredentials: true },
    );

    return data.data;
  } catch (err: any) {
    const status = err?.response?.status;
    if (status === 404) {
      throw new NotFoundError("User Does not Exist");
    }
    throw err;
  }
};

export const fetchCirclesList = async (): Promise<
  TUserCirclesList["roles"]
> => {
  const { data } = await apiRequest.get<TUserCirclesList>(
    API_ENDPOINTS.auth.roleList,
  );
  return data.roles;
};

export const fetchUserAccountConfig =
  async (): Promise<TUserAccountConfigResponse> => {
    const { data } = await apiRequest.get<TUserAccountConfigResponse>(
      API_ENDPOINTS.profile.self,
    );
    return data;
  };

export const fetchUserCirclesAndRoles =
  async (): Promise<TUserCirclesResponse> => {
    const { data } = await apiRequest.get<TUserCirclesResponse>(
      API_ENDPOINTS.auth.roleList,
    );
    return data;
  };

export const fetchFriendList = async (
  payload: TFriendListRequest,
): Promise<TFriendListResponse> => {
  const { data } = await apiRequest.get<TFriendListResponse>(
    API_ENDPOINTS.users.friendList(payload.user_id),
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                                 Query Hooks                                */
/* -------------------------------------------------------------------------- */

export const useGetFriendList = (
  { userId, isSelf }: { userId?: string; isSelf?: boolean },
  options: Omit<
    UseQueryOptions<TFriendListResponse, Error, TFriendListResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const getUserId = isSelf ? localStorageService.getActiveUserId() : userId;
  const payload: TFriendListRequest = {
    user_id: getUserId || "",
  };
  return useQuery({
    queryKey: dashboardQueryKeys.getFriendList(payload.user_id),
    queryFn: () => fetchFriendList(payload),
    ...options,
  });
};
export const useGetFriendListTransformed = (
  { userId, isSelf }: { userId?: string; isSelf?: boolean },
  options: Omit<
    UseQueryOptions<TProfileUI[], Error, TProfileUI[]>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const getUserId = isSelf ? localStorageService.getActiveUserId() : userId;
  const payload: TFriendListRequest = {
    user_id: getUserId || "",
  };

  return useQuery({
    queryKey: [...dashboardQueryKeys.getFriendList(payload.user_id), "transformed"],
    queryFn: async () => {
      const friendListRes = await fetchFriendList(payload);
      const profilesResponses = await Promise.all(
        friendListRes.users.map((id) => fetchProfileById(id))
      );

      return profilesResponses.map((res): TProfileUI => {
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
      });
    },
    ...options,
  });
};

export const useGetServerConfig = (
  options: Omit<
    UseQueryOptions<TServerConfig, Error, TServerConfig>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: dashboardQueryKeys.serverConfig(),
    queryFn: fetchServerConfig,
    ...options,
  });
};

export const useGetCirclesList = (
  options: Omit<
    UseQueryOptions<
      TUserCirclesList["roles"],
      Error,
      TUserCirclesList["roles"]
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: dashboardQueryKeys.getUsersCirclList(),
    queryFn: fetchCirclesList,
    ...options,
  });
};

export const useGetUserAccountConfig = (
  options: Omit<
    UseQueryOptions<
      TUserAccountConfigResponse,
      Error,
      TUserAccountConfigResponse
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: userQueryKeys.account(),
    queryFn: fetchUserAccountConfig,
    ...options,
  });
};

export const useGetUserCircles = (
  options: Omit<
    UseQueryOptions<TUserCirclesResponse, Error, TUserCirclesResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: userQueryKeys.circles(),
    queryFn: fetchUserCirclesAndRoles,
    ...options,
  });
};
