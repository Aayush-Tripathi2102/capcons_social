// hooks/api/roles/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { createNotification } from "@/components/notifications/notifications";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { localStorageService } from "@/lib/localStorage";
import { TRole, TRolesResponse, TUserRoleDataResponse } from "./types";
import { generateAllPermissions } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                               Query Key Setup                              */
/* -------------------------------------------------------------------------- */

export const rolesStandaloneKeys = {
  getRolesByCircle: "get-roles-by-circle",
  getUserRoleDatabyId: "get-user-role-data-by-id",
};

export const roleQueryKeys = {
  getRoles: (circleId: string) =>
    [rolesStandaloneKeys.getRolesByCircle, circleId] as const,
  getUserRoleData: ({
    circleId,
    userId,
  }: {
    circleId: string;
    userId: string;
  }) => [rolesStandaloneKeys.getUserRoleDatabyId, circleId, userId] as const,
};

/* -------------------------------------------------------------------------- */
/*                              Fetch Order APIs                              */
/* -------------------------------------------------------------------------- */

export const fetchRolesByCircleId = async () => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();

  const response = await apiRequest.get<TRolesResponse>(
    `/auth/role-list/circle/${ActiveCircleId}`,
  );
  return response.data;
};

export const fetchUserRolesDataByUserId = async ({
  userId,
}: {
  userId: string;
}) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();

  const response = await apiRequest.get<TUserRoleDataResponse>(
    `/auth/roles/user?circle_id=${ActiveCircleId}&user_id=${userId}`,
  );
  return response.data;
};

export const updateRole = async ({
  payload,
  roleId,
}: {
  payload: { role_name: string; permissions: string[] };
  roleId: string;
}) => {
  const response = await apiRequest.patch(
    API_ENDPOINTS.auth.roleDetail(roleId),
    payload,
  );
  return response.data;
};

export const createRole = async ({
  payload,
}: {
  payload: { role_name: string; permissions: string[] };
}) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const response = await apiRequest.post(API_ENDPOINTS.auth.roles, {
    ...payload,
    circle_id: ActiveCircleId,
  });
  return response.data;
};

/* -------------------------------------------------------------------------- */
/*                                React Queries                               */
/* -------------------------------------------------------------------------- */

type TAllPermissions = ReturnType<typeof generateAllPermissions>;

export type TRolesById = Record<
  string,
  TRole & { allPermissions: TAllPermissions }
>;

export const useGetUserRolesData = (
  { userId }: { userId: string },
  options: Omit<
    UseQueryOptions<TUserRoleDataResponse, Error, any>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();

  return useQuery({
    queryKey: roleQueryKeys.getUserRoleData({
      circleId: ActiveCircleId ?? "",
      userId,
    }),
    queryFn: () => fetchUserRolesDataByUserId({ userId }),
    select: (data) => {
      const role = data?.role;

      if (!role) return null;

      return {
        ...role,
        allPermissions: generateAllPermissions(role.permissions || []),
      };
    },
    enabled: !!ActiveCircleId,
    ...options,
  });
};

export const useGetRolesByCircleId = (
  options: Omit<
    UseQueryOptions<TRolesResponse, Error, TRolesById>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();

  return useQuery({
    queryKey: roleQueryKeys.getRoles(ActiveCircleId ?? ""),
    queryFn: () => fetchRolesByCircleId(),
    select: (data) => {
      return data?.roles?.reduce<TRolesById>((acc, role) => {
        acc[role._id] = {
          ...role,
          allPermissions: generateAllPermissions(role.permissions || []),
        };
        return acc;
      }, {});
    },
    enabled: !!ActiveCircleId && (options?.enabled ?? true),
    ...options,
  });
};

export const useUpdateRoleId = ({ userId }: { userId?: string } = {}) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateRole,
    onError: () => {
      createNotification({
        type: "error",
        title: "Failed to update role permissions",
      });
    },
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Role permissions updated",
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: roleQueryKeys.getRoles(ActiveCircleId ?? ""),
      });
      if (userId) {
        queryClient.invalidateQueries({
          queryKey: roleQueryKeys.getUserRoleData({
            circleId: ActiveCircleId ?? "",
            userId,
          }),
        });
      }
    },
  });
};

export const useCreateRole = () => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createRole,
    onMutate: async () => {
      await queryClient.cancelQueries();
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({
        queryKey: roleQueryKeys.getRoles(ActiveCircleId ?? ""),
      });
    },
  });
};
