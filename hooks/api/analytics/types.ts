// hooks/api/analytics/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

export interface TBaseStatsRequest {
  startTime?: string;
  endTime?: string;
  activeCircleId?: string;
  grouping?: "daily" | "weekly" | "monthly" | "yearly" | "custom";
  limit?: number;
  offset?: number;
}

export interface TOrdersStatsRequest extends TBaseStatsRequest {
  activeCircleId: string;
}

export interface TCancellationStatsRequest extends TBaseStatsRequest {
  grouping: "daily" | "weekly" | "monthly" | "yearly" | "custom";
}

export interface TProductsStatsRequest {
  start?: string;
  end?: string;
}

export interface TProductsRevenueStatsRequest extends TBaseStatsRequest {
  circleId: string;
  allocated?: boolean;
}

export type TFiltersTypes = 
  | TOrdersStatsRequest 
  | TCancellationStatsRequest 
  | TProductsRevenueStatsRequest;

export interface TOrderStatsData {
  _id: string;
  allocatedCount: number;
  successRate: number;
  totalFinalAmount: number;
  totalOrders: number;
  totalSold: number;
  unallocatedCount: number;
  delivered: number;
  fulfilled: number;
  netOrderCount: number;
  refunded: number;
}

export interface TFormattedStat {
  title: string;
  value: number;
  percentageChange: number;
  chart: "up" | "down" | "neutral";
}

export interface TOrderStatsResponse extends TApiBaseResponse {
  data: TOrderStatsData[];
  formattedStats?: {
    orders: TFormattedStat;
    itemsOrdered: TFormattedStat;
    refunds: TFormattedStat;
    fulfilled: TFormattedStat;
    delivered: TFormattedStat;
    revenue: TFormattedStat;
  };
}

export interface TCancellationStatsData {
  totalCancelled: number;
  totalRefunded: number;
  totalReturns: number;
  period: string;
}

export interface TCancellationStatsResponse extends TApiBaseResponse {
  data: TCancellationStatsData[];
}

export interface TPromoStatsItem {
  _id: string;
  totalDiscount: number;
  totalUsed: number;
}

export interface TPromoStatsData {
  topDiscount: TPromoStatsItem[];
  topUsed: TPromoStatsItem[];
}

export interface TPromoStatsResponse extends TApiBaseResponse {
  data: TPromoStatsData[];
}

export interface TPromoSummaryData {
  active_true: number;
  inactive_true: number;
  date_active_count: number;
  actual_active_count: number;
  actual_inactive_count: number;
}

export interface TPromoSummaryResponse extends TApiBaseResponse {
  data: TPromoSummaryData;
}

export interface TProductRevenueItem {
  _id: string;
  totalRevenue: number;
  netDiscount: number;
  netPromoDiscount: number;
  slug: string;
  totalSold: number;
}

export interface TProductsRevenueStatsResponse extends TApiBaseResponse {
  data: {
    topNetDiscount: TProductRevenueItem[];
    topNetPromoDiscount: TProductRevenueItem[];
    topRevenue: TProductRevenueItem[];
    topSold: TProductRevenueItem[];
  };
}

export interface TProductStatsResponse extends TApiBaseResponse {
  data: any; // Complex untyped stat in legacy
}
