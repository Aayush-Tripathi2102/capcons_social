// hooks/api/orders/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  keepPreviousData,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TOrder,
  TOrderFilters,
  TOrderListResponse,
  TOrderDetailResponse,
  TPushToDelieveryPartnerRequest,
  TUpdateOrderRequest,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const orderQueryKeys = {
  list: (circleId: string, filters: Partial<TOrderFilters>) =>
    ["orders", circleId, filters] as const,
  detail: (circleId: string, orderId: string) =>
    ["order", circleId, orderId] as const,
};

/**
 * Builds query parameters for orders (preserved legacy logic).
 */
function buildOrderQueryParams(
  filters: Partial<TOrderFilters>,
): URLSearchParams {
  const params = new URLSearchParams();

  const appendIfDefined = (key: string, value?: string | number | boolean) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  };

  appendIfDefined("payment_type", filters.payment_type);
  appendIfDefined("page", filters.page);
  appendIfDefined("length", filters.length);
  appendIfDefined("sort", filters.sort);
  appendIfDefined("search", filters.search);
  appendIfDefined("email", filters.email);
  appendIfDefined("awbNumber", filters.awbNumber);
  appendIfDefined("phone", filters.phone);
  appendIfDefined("payment_id", filters.payment_id);
  appendIfDefined("userId", filters.userId);
  appendIfDefined("suborderId", filters.suborderId);
  appendIfDefined("pincode", filters.pincode);
  appendIfDefined("startDate", filters.startDate);
  appendIfDefined("endDate", filters.endDate);

  if (filters.status?.length) {
    const statusStr = filters.status
      .filter((item) => item !== "pending")
      .join(",");
    appendIfDefined("status", statusStr);
  }

  return params;
}

/**
 * Fetch orders with Elastic Search support (preserved legacy logic).
 */
export const fetchOrders = async (
  circleId: string,
  filters: Partial<TOrderFilters>,
): Promise<TOrderListResponse> => {
  const params = buildOrderQueryParams(filters);
  const hasSearchQuery = !!filters.search?.trim();

  // Use ElasticSearch for search queries, standard endpoint otherwise
  const endpoint = hasSearchQuery
    ? API_ENDPOINTS.ecommerce.orderSearch || "elastic-search/orders/search"
    : API_ENDPOINTS.ecommerce.orders(circleId);

  if (hasSearchQuery) {
    params.append("index", `${circleId}-o-prod`);
  }

  const { data } = await apiRequest.get<TOrderListResponse>(
    `${endpoint}${params.toString() ? `?${params.toString()}` : ""}`,
  );

  return data;
};

export const fetchOrderDetail = async (
  circleId: string,
  orderId: string,
): Promise<TOrderDetailResponse> => {
  const { data } = await apiRequest.get<TOrderDetailResponse>(
    API_ENDPOINTS.ecommerce.orderDetail(orderId),
    { params: { circle_id: circleId } },
  );
  return data;
};

export const cancelOrderFn = async (payload: {
  circleId: string;
  subOrderId: string;
  status: number;
}): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    `orders/suborder/${payload.subOrderId}?circle_id=${payload.circleId}`,
    { status: `${payload.status}` },
  );
  return data;
};

export const updateSubOrderStatusFn = async (payload: {
  circleId: string;
  subOrderId: string;
  status: string;
}): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    `orders/suborder/${payload.subOrderId}?circle_id=${payload.circleId}`,
    { status: payload.status },
  );
  return data;
};

export const pushToDeliveryPartnerFn = async (
  payload: TPushToDelieveryPartnerRequest,
): Promise<any> => {
  const { data } = await apiRequest.post(
    API_ENDPOINTS.ecommerce.shippingPush,
    payload,
  );
  return data;
};

export const updateOrderFn = async (
  payload: TUpdateOrderRequest,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    API_ENDPOINTS.ecommerce.orderDetail(payload.orderId),
    {
      address: payload.address,
      notes: payload.notes,
      circle_id: payload.circleId,
    },
  );
  return data;
};

/**
 * Hook for fetching orders with pagination and filtering.
 */
export const useGetOrders = (
  circleId: string,
  filters: Partial<TOrderFilters>,
) => {
  return useQuery({
    queryKey: orderQueryKeys.list(circleId, filters),
    queryFn: () => fetchOrders(circleId, filters),
    placeholderData: keepPreviousData,
    enabled: !!circleId,
    select: (data) => {
      // Restore prev/next ID logic for single order view context
      if (filters.orderId?.trim()) {
        const orderIds = data?.data?.orders?.map((item) => item.orderId) ?? [];
        const currentIndex = orderIds.indexOf(filters.orderId);
        return {
          ...data,
          prevId: currentIndex > 0 ? orderIds[currentIndex - 1] : "",
          nextId:
            currentIndex < orderIds.length - 1
              ? orderIds[currentIndex + 1]
              : "",
        };
      }
      return { ...data, prevId: "", nextId: "" };
    },
  });
};

/**
 * Hook for fetching a single order.
 */
export const useGetOrderDetail = (circleId: string, orderId: string) => {
  return useQuery({
    queryKey: orderQueryKeys.detail(circleId, orderId),
    queryFn: () => fetchOrderDetail(circleId, orderId),
    enabled: !!circleId && !!orderId,
    select: (data) => data.data,
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelOrderFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Order Cancelled",
        text: `Order suborder ${variables.subOrderId} has been cancelled successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
};

export const useUpdateSubOrderStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSubOrderStatusFn,
    onMutate: async (variables) => {
      // Optimized: Cancel outgoing order queries
      await queryClient.cancelQueries({ queryKey: ["orders"] });

      const previousOrders = queryClient.getQueriesData({
        queryKey: ["orders"],
      });

      // OPTIMISTIC UPDATE: Update suborder status in the list
      queryClient.setQueriesData({ queryKey: ["orders"] }, (old: any) => {
        if (!old?.data?.orders) return old;
        return {
          ...old,
          data: {
            ...old.data,
            orders: old.data.orders.map((order: TOrder) => ({
              ...order,
              subOrders: order.subOrders?.map((sub) =>
                sub.subOrderId === variables.subOrderId
                  ? { ...sub, latestStatusCode: variables.status }
                  : sub,
              ),
            })),
          },
        };
      });

      return { previousOrders };
    },
    onError: (_err, _vars, context) => {
      if (context?.previousOrders) {
        context.previousOrders.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Status Updated",
        text: "Sub-order status updated successfully.",
      });
    },
  });
};

export const usePushOrderToDeliveryPartner = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: pushToDeliveryPartnerFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Assigned Partner",
        text: `Delivery partner assigned for order ${variables.order_id}.`,
      });
      queryClient.invalidateQueries({
        queryKey: ["order", variables.circle_id, variables.order_id],
      });
    },
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateOrderFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Order Updated",
        text: "Order details have been successfully updated.",
      });
      queryClient.invalidateQueries({
        queryKey: ["order", variables.circleId, variables.orderId],
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
};
