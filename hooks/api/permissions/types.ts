// hooks/api/permissions/types.ts

export interface UserRole {
  _id: string;
  role_name: string;
  circle_id: string;
  hierarchy: number;
  permissions: string[];
}

export interface UserPermissionsResponse {
  message: string;
  role: UserRole;
}

export interface UsersPermissions {
  message: string;
  role: {
    _id: string;
    role_name: string;
    circle_id: string;
    hierarchy: number;
    permissions: string[];
  };
}
