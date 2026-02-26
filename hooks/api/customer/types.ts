// hooks/api/customer/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TCustomerAddress {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  pincode: string;
  city: string;
  state: string;
  landmark: string;
  country: string;
  addressType: string;
}

export interface TCustomer {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  firstOrderDate: string;
  lastOrderDate: string;
  totalOrder: number;
  totalAmount: number;
  address?: TCustomerAddress;
}

export interface TCustomerStats {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  ltv: number;
  orders: number;
  firstOrderDate: string; 
}

export interface TCustomerFilters {
  circleId: string;
  userId?: string;
  page?: string | number;
  length?: string | number;
  sort?:
    | "maxAmount"
    | "minAmount"
    | "maxOrder"
    | "minOrder"
    | "minFirstOrderDate"
    | "maxFirstOrderDate"
    | "minLastOrderDate"
    | "maxLastOrderDate"
    | "";
}

export interface TCustomerListResponse extends TApiBaseResponse {
  data: {
    customers: TCustomer[];
    count: number;
  };
  prevId?: string | null;
  nextId?: string | null;
}

export interface TCustomerStatsResponse extends TApiBaseResponse {
  data: TCustomerStats;
}
