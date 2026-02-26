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
} from "./types";
import { NotFoundError } from "@/lib/errors/notFound";

export const CapconsDashboardKeys = {
  getServerConfig: "server-config",
  getUserCirclesList: "circles-list",
};

export const dashboardQueryKeys = {
  serverConfig: () => [CapconsDashboardKeys.getServerConfig] as const,
  getUsersCirclList: () => [CapconsDashboardKeys.getUserCirclesList],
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

/* -------------------------------------------------------------------------- */
/*                                 Query Hooks                                */
/* -------------------------------------------------------------------------- */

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
