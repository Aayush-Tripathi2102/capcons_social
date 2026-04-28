// hooks/api/members/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TMember {
  user_id: string;
  email: string;
  phone_number: string;
  name: string;
  pfp_url: string;
  user_name: string;
  role_details: {
    _id: string;
    role_name: string;
    circle_id: string;
    hierarchy: number;
    permissions: string[] | null;
  };
}

export type TMembersResponse = TApiBaseResponse & {
  data: TMember[];
  total: number;
};

export type TFollwingResponse = {
  users: string[];
  message: string;
};

export interface TInviteMemberDTO {
  role_id: string;
  email: string;
}
