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

export interface TUserAccountConfig extends TServerConfig {}
export interface TUserAccountConfigResponse extends TServerConfigResponse {}
export interface TUserCirclesResponse extends TUserCirclesList {}
