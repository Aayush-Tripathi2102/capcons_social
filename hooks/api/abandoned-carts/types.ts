// hooks/api/abandoned-carts/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TAbandonedCart {
  _id: string;
  orderId: string;
  total_amount: number;
  status: string;
  created_at: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  recovery_status: number;
}

export type TAbandonedCartsResponse = TApiBaseResponse & {
  data: {
    data: TAbandonedCart[];
    count: number;
  };
};

export interface TAbandonedCartsFilter {
  circleId: string;
  page?: number;
  length?: number;
  sort?: string;
  email?: string;
  userId?: string;
  payment_type?: string;
  phone?: string;
  pincode?: string;
  startDate?: string;
  endDate?: string;
  orderId?: string;
}
