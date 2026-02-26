// hooks/api/abandoned-carts/queries.tsx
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
import type { TAbandonedCartsFilter, TAbandonedCartsResponse } from "./types";
import { orderQueryKeys } from "../orders/queries";

export const abandonedCartQueryKeys = {
  list: (circleId: string, filters: Partial<TAbandonedCartsFilter>) =>
    ["abandoned-carts", circleId, filters] as const,
};

function buildAbandonedCartQueryParams(
  filters: Partial<TAbandonedCartsFilter>,
): URLSearchParams {
  const params = new URLSearchParams();
  const appendIfDefined = (key: string, value?: string | number | boolean) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  };

  appendIfDefined("page", filters.page);
  appendIfDefined("length", filters.length);
  appendIfDefined("sort", filters.sort);
  appendIfDefined("email", filters.email);
  appendIfDefined("userId", filters.userId);
  appendIfDefined("payment_type", filters.payment_type);
  appendIfDefined("phone", filters.phone);
  appendIfDefined("pincode", filters.pincode);
  appendIfDefined("startDate", filters.startDate);
  appendIfDefined("endDate", filters.endDate);

  return params;
}

export const fetchAbandonedCarts = async (
  circleId: string,
  filters: Partial<TAbandonedCartsFilter>,
): Promise<TAbandonedCartsResponse> => {
  const params = buildAbandonedCartQueryParams(filters);
  const { data } = await apiRequest.get<TAbandonedCartsResponse>(
    `${API_ENDPOINTS.ecommerce.abandonedCarts(circleId)}?${params.toString()}`,
  );
  return data;
};

export const updateAbandonedCartFn = async (payload: {
  circleId: string;
  orderId: string;
  recovery_status: number;
}): Promise<any> => {
  const { data } = await apiRequest.patch(
    API_ENDPOINTS.ecommerce.abandonedUpdate(payload.orderId),
    { recovery_status: payload.recovery_status, circle_id: payload.circleId },
  );
  return data;
};

export const useGetAbandonedCarts = (
  circleId: string,
  filters: Partial<TAbandonedCartsFilter>,
  options: Omit<
    UseQueryOptions<TAbandonedCartsResponse, Error, TAbandonedCartsResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: abandonedCartQueryKeys.list(circleId, filters),
    queryFn: () => fetchAbandonedCarts(circleId, filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    select: (data) => {
      // Restore prev/next ID navigation logic for context
      if (filters.orderId?.trim()) {
        const ids = data?.data?.data?.map((item: any) => item.orderId) ?? [];
        const currentIndex = ids.indexOf(filters.orderId);
        return {
          ...data,
          data: {
            ...data.data,
            prevId: currentIndex > 0 ? ids[currentIndex - 1] : null,
            nextId:
              currentIndex < ids.length - 1 ? ids[currentIndex + 1] : null,
          },
        };
      }
      return data;
    },
    ...options,
  });
};

export const useUpdateAbandonedCart = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateAbandonedCartFn,
    onMutate: async (variables) => {
      // OPTIMISTIC UPDATE: Update recovery status in the associated order query
      await queryClient.cancelQueries();
      const singleOrderKey = orderQueryKeys.detail(
        variables.circleId,
        variables.orderId,
      );
      const previousOrder = queryClient.getQueryData(singleOrderKey);

      queryClient.setQueryData(singleOrderKey, (old: any) => {
        if (!old?.data) return old;
        return {
          ...old,
          data: {
            ...old.data,
            extra_data: {
              ...old.data.extra_data,
              recovery_status: variables.recovery_status,
            },
          },
        };
      });

      return { previousOrder };
    },
    onError: (_err, variables, context) => {
      if (context?.previousOrder) {
        queryClient.setQueryData(
          orderQueryKeys.detail(variables.circleId, variables.orderId),
          context.previousOrder,
        );
      }
    },
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({
        queryKey: orderQueryKeys.detail(variables.circleId, variables.orderId),
      });
      queryClient.invalidateQueries({ queryKey: ["abandoned-carts"] });
    },
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Cart Updated",
        text: "Recovery status updated successfully.",
      });
    },
  });
};
