// hooks/api/analytics/queries.tsx
import {
  useQuery,
  type UseQueryOptions,
  keepPreviousData,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { getChartType, getPercentageChange } from "@/lib/utils";
import { localStorageService } from "@/lib/localStorage";
import type {
  TBaseStatsRequest,
  TOrdersStatsRequest,
  TOrderStatsResponse,
  TOrderStatsData,
  TFormattedStat,
  TCancellationStatsRequest,
  TCancellationStatsResponse,
  TPromoStatsResponse,
  TPromoSummaryResponse,
  TProductsRevenueStatsRequest,
  TProductsRevenueStatsResponse,
  TProductsStatsRequest,
  TProductStatsResponse,
} from "./types";

export const analyticsQueryKeys = {
  orders: (circleId: string, filters: TOrdersStatsRequest) =>
    ["analytics", "orders", circleId, filters] as const,
  cancellation: (circleId: string, filters: TCancellationStatsRequest) =>
    ["analytics", "cancellation", circleId, filters] as const,
  promoStats: (circleId: string, filters: TBaseStatsRequest) =>
    ["analytics", "promo", circleId, filters] as const,
  promoSummary: (circleId: string) =>
    ["analytics", "promo-summary", circleId] as const,
  productsRevenue: (circleId: string, filters: TProductsRevenueStatsRequest) =>
    ["analytics", "products-revenue", circleId, filters] as const,
  productsActiveInactive: (circleId: string, filters: TProductsStatsRequest) =>
    ["analytics", "products-active-inactive", circleId, filters] as const,
};

/**
 * Build query params for stats (preserved legacy logic).
 */
export function buildStatsQueryParams(filters: any) {
  const params = new URLSearchParams();
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";

  params.append("circleId", ActiveCircleId);
  if (filters.limit) params.append("limit", filters.limit.toString());
  if (filters.allocated !== undefined)
    params.append("allocated", filters.allocated.toString());
  if (filters.startTime) params.append("startTime", filters.startTime);
  if (filters.endTime) params.append("endTime", filters.endTime);
  if (filters.offset) params.append("offset", filters.offset.toString());
  if (filters.grouping) params.append("grouping", filters.grouping);

  return params;
}

export const fetchOrdersStats = async (
  circleId: string,
  filters: TOrdersStatsRequest,
): Promise<TOrderStatsResponse> => {
  const response = await apiRequest.get<TOrderStatsResponse>(
    `${API_ENDPOINTS.ecommerce.orderStats}?circleId=${circleId}&grouping=${filters.grouping}&startTime=${filters.startTime}&endTime=${filters.endTime}`,
  );
  return response.data;
};

export const fetchCancellationStats = async (
  circleId: string,
  filters: TCancellationStatsRequest,
): Promise<TCancellationStatsResponse> => {
  const queryParams: Record<string, string> = {
    circleId: circleId ?? "",
    grouping: filters?.grouping ?? "",
  };
  if (filters.startTime) queryParams.startTime = filters.startTime;
  if (filters.endTime) queryParams.endTime = filters.endTime;

  const searchParams = new URLSearchParams(queryParams);
  const response = await apiRequest.get<TCancellationStatsResponse>(
    `${API_ENDPOINTS.ecommerce.orderCancellation}?${searchParams.toString()}`,
  );
  return response.data;
};

export const fetchPromoStats = async (
  circleId: string,
  filters: TBaseStatsRequest,
): Promise<TPromoStatsResponse> => {
  const queryParams: Record<string, string> = {
    circleId: circleId ?? "",
    limit: filters?.limit?.toString() ?? "",
    offset: filters?.offset?.toString() ?? "",
  };
  if (filters.startTime) queryParams.startTime = filters.startTime;
  if (filters.endTime) queryParams.endTime = filters.endTime;

  const searchParams = new URLSearchParams(queryParams);
  const response = await apiRequest.get<TPromoStatsResponse>(
    `${API_ENDPOINTS.ecommerce.orderCoupons}?${searchParams.toString()}`,
  );
  return response.data;
};

export const fetchPromoSummary = async (
  circleId: string,
): Promise<TPromoSummaryResponse> => {
  const response = await apiRequest.get<TPromoSummaryResponse>(
    API_ENDPOINTS.utils.promoStats(circleId),
  );
  return response.data;
};

export const fetchProductRevenueStats = async (
  filters: TProductsRevenueStatsRequest,
): Promise<TProductsRevenueStatsResponse> => {
  const params = buildStatsQueryParams(filters);
  const { data } = await apiRequest.get<TProductsRevenueStatsResponse>(
    `${API_ENDPOINTS.ecommerce.orderProducts}?${params.toString()}`,
  );
  return data;
};

export const fetchProductsActiveInactiveStats = async (
  circleId: string,
  filters: TProductsStatsRequest,
): Promise<TProductStatsResponse> => {
  const response = await apiRequest.get<TProductStatsResponse>(
    `${API_ENDPOINTS.ecommerce.productsStats(circleId)}?startTime=${filters.start}&endTime=${filters.end}`,
  );
  return response.data;
};

export const useGetOrdersStats = (
  filters: TOrdersStatsRequest,
  options: Omit<
    UseQueryOptions<TOrderStatsResponse, Error, any>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.orders(filters.activeCircleId, filters),
    queryFn: () => fetchOrdersStats(filters.activeCircleId, filters),
    enabled: !!filters.activeCircleId,
    placeholderData: keepPreviousData,
    select: (data) => {
      const c = data?.data?.[0] ?? ({} as TOrderStatsData);
      const p = data?.data?.[1] ?? ({} as TOrderStatsData);

      const stat = (
        title: string,
        key: keyof TOrderStatsData,
      ): TFormattedStat => {
        const currValue = Number(c[key] ?? 0);
        const prevValue = Number(p[key] ?? 0);

        const pct = getPercentageChange(currValue, prevValue);
        const chart = getChartType(pct);

        return {
          title,
          value: currValue,
          percentageChange: pct,
          chart,
        };
      };

      return {
        ...data,
        formattedStats: {
          orders: stat("Orders", "totalSold"),
          itemsOrdered: stat("Items Ordered", "allocatedCount"),
          refunds: stat("Refunds", "refunded"),
          fulfilled: stat("Orders fulfilled", "fulfilled"),
          delivered: stat("Orders delivered", "delivered"),
          revenue: stat("Revenue", "totalFinalAmount"),
        },
      };
    },
  });
};

export const useGetCancellationStats = (
  circleId: string,
  filters: TCancellationStatsRequest,
  options: Omit<
    UseQueryOptions<
      TCancellationStatsResponse,
      Error,
      TCancellationStatsResponse
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.cancellation(circleId, filters),
    queryFn: () => fetchCancellationStats(circleId, filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetPromoStats = (
  circleId: string,
  filters: TBaseStatsRequest,
  options: Omit<
    UseQueryOptions<TPromoStatsResponse, Error, TPromoStatsResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.promoStats(circleId, filters),
    queryFn: () => fetchPromoStats(circleId, filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetPromoSummary = (
  circleId: string,
  options: Omit<
    UseQueryOptions<TPromoSummaryResponse, Error, TPromoSummaryResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.promoSummary(circleId),
    queryFn: () => fetchPromoSummary(circleId),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetProductsRevenueStats = (
  circleId: string,
  filters: TProductsRevenueStatsRequest,
  options: Omit<
    UseQueryOptions<
      TProductsRevenueStatsResponse,
      Error,
      TProductsRevenueStatsResponse
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.productsRevenue(circleId, filters),
    queryFn: () => fetchProductRevenueStats(filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetActiveInactiveProductsStats = (
  circleId: string,
  filters: TProductsStatsRequest,
  options: Omit<
    UseQueryOptions<TProductStatsResponse, Error, TProductStatsResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: analyticsQueryKeys.productsActiveInactive(circleId, filters),
    queryFn: () => fetchProductsActiveInactiveStats(circleId, filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};
