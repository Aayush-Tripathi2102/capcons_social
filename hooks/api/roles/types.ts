// hooks/api/roles/types.ts

export type TPermissionGroup =
  | "dashboard"
  | "product"
  | "blog"
  | "orders"
  | "refund"
  | "user"
  | "coupons"
  | "settings";

export type TPermissionAction = "create" | "read" | "update" | "delete";

export interface TRole {
  _id: string;
  role_name: string;
  circle_id: string;
  hierarchy: number;
  permissions: string[];
}

export interface TRolesResponse {
  message: string;
  roles: TRole[] | null;
}

export interface TUserRoleDataResponse {
  message: string;
  role: TRole;
}
