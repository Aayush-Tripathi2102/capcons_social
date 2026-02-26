// hooks/api/permissions/queries.tsx
import { apiRequest } from "@/config/clientConfig";
import type { UserPermissionsResponse, UserRole } from "./types";
import { useQuery } from "@tanstack/react-query";

const PermissionKeys = {
  getAllUserPermissions: ["user-permissions"] as const,
  invite: () => ["users", "invite"] as const,
  list: () => ["users", "list"] as const,
  roles: () => ["users", "roles"] as const,
};

export const userPermissionsQueryKeys = {
  byUserAndCircle: (params: { circleId: string | null; userId: string }) =>
    [PermissionKeys.getAllUserPermissions, params] as const,
  inviteList: () => [PermissionKeys.invite(), "list"] as const,
  allRoles: () => [PermissionKeys.roles(), "all"] as const,
  invitesByCircle: (circleId: string) =>
    [PermissionKeys.invite(), { circleId }] as const,
};

export const fetchUserPermissions = async (params: {
  circleId: string;
  userId: string;
}): Promise<UserRole> => {
  const { circleId, userId } = params;

  const response = await apiRequest.get<UserPermissionsResponse>(
    `auth/roles/user?circle_id=${circleId}&user_id=${userId}`,
  );

  return response.data.role;
};

export const useGetUserPermissions = (params: {
  circleId: string | null;
  userId: string;
}) => {
  return useQuery({
    queryKey: userPermissionsQueryKeys.byUserAndCircle(params),
    queryFn: () =>
      fetchUserPermissions({
        circleId: params.circleId ?? "",
        userId: params.userId,
      }),
    enabled: !!params.circleId && !!params.userId,
  });
};
