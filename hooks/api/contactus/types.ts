// hooks/api/contactus/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TContactUsEntry {
  _id: string;
  first_name: string;
  last_name: string;
  phone: string;
  country_code: string;
  email: string;
  purpose: string;
  message: string;
  circle_id: string;
  archived: boolean;
  created_at: string;
}

export interface TContactUsResponse extends TApiBaseResponse {
  count: number;
  data: TContactUsEntry[];
}

export interface TContactFilters {
  circleId: string;
  startDate?: string;
  endDate?: string;
  purpose?: string;
  page?: number;
  length?: number;
}
