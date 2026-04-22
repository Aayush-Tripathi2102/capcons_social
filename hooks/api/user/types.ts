// hooks/api/user/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TServerConfig {
  user_id: string;
  email: string;
  phone_number: string;
  country_code: string;
  is_email_verified: boolean;
  is_phone_verified: boolean;
  required_2fa: boolean;
  merged_user_id: string;
  kyc_status: string;
  name: string;
}

export interface TServerConfigResponse extends TApiBaseResponse {
  data: TServerConfig;
}

export interface TUserCircleRole {
  id: string;
  circle_id: string;
  role_name: string;
  hierarchy: number;
  permissions: string[];
}

export interface TUserCirclesList extends TApiBaseResponse {
  roles: TUserCircleRole[];
}

export type TUserAccountConfig = TServerConfig;
export type TUserAccountConfigResponse = TServerConfigResponse;
export type TUserCirclesResponse = TUserCirclesList;

export interface TFriendListRequest {
  user_id: string;
}  

export interface TFriendListResponse  {
  users: string[];
}