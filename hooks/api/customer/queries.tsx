// hooks/api/customer/queries.tsx
import {
  useQuery,
  type UseQueryOptions,
  keepPreviousData,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { localStorageService } from "@/lib/localStorage";
import type {
  TCustomerFilters,
  TCustomerListResponse,
  TCustomerStatsResponse,
} from "./types";

export const customerQueryKeys = {
  list: (filters: TCustomerFilters) =>
    [
      "customers",
      filters.circleId,
      filters.page,
      filters.length,
      filters.sort,
    ] as const,
  stats: (circleId: string, userId: string) =>
    ["customer-stats", circleId, userId] as const,
};

/**
 * Fetch customer list with filtering and pagination (preserved legacy logic).
 */
export const fetchCustomerList = async (
  filters: TCustomerFilters,
): Promise<TCustomerListResponse> => {
  const params = new URLSearchParams();

  if (filters.page) params.append("page", filters.page.toString());
  if (filters.length) params.append("length", filters.length.toString());
  if (filters.sort) params.append("sort", filters.sort);

  const { data } = await apiRequest.get<TCustomerListResponse>(
    `orders/orders/${filters.circleId}/customers?${params.toString()}`,
  );
  return data;
};

/**
 * Fetch specific customer LTV stats.
 */
export const fetchCustomerStats = async (
  userId: string,
): Promise<TCustomerStatsResponse> => {
  const { data } = await apiRequest.get<TCustomerStatsResponse>(
    `orders/stats/ltv?user_id=${userId}`,
  );
  return data;
};

/**
 * Hook for fetching customers.
 */
export const useGetCustomerList = (filters: TCustomerFilters) => {
  return useQuery({
    queryKey: customerQueryKeys.list(filters),
    queryFn: () => fetchCustomerList(filters),
    enabled: !!filters.circleId,
    placeholderData: keepPreviousData,
    select: (data) => {
      // Restore prev/next ID navigation logic
      if (filters.userId) {
        const userIds = data?.data?.customers?.map((item) => item.userId) ?? [];
        const currentIndex = userIds.indexOf(filters.userId);
        return {
          ...data,
          prevId: currentIndex > 0 ? userIds[currentIndex - 1] : null,
          nextId:
            currentIndex < userIds.length - 1
              ? userIds[currentIndex + 1]
              : null,
        };
      }
      return data;
    },
  });
};

/**
 * Hook for fetching customer stats.
 */
export const useGetCustomerStats = (userId: string) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: customerQueryKeys.stats(circleId, userId),
    queryFn: () => fetchCustomerStats(userId),
    enabled: !!circleId && !!userId,
    placeholderData: keepPreviousData,
  });
};
