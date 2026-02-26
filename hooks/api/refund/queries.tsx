// hooks/api/refund/queries.tsx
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
  TRefundMutationDTO,
  TRefundRequestDTO,
  TReturnRequestConcludeDTO,
} from "./types";
import { orderQueryKeys } from "../orders/queries";

export const refundQueryKeys = {
  returnRequests: (
    circleId: string,
    suborderId: string,
    page?: number,
    length?: number,
  ) => ["return-requests", circleId, suborderId, { page, length }] as const,
};

export const fetchReturnRequests = async (
  circleId: string,
  suborderId: string,
  page?: number,
  length?: number,
): Promise<TRefundRequestDTO> => {
  const { data } = await apiRequest.get<TRefundRequestDTO>(
    `${API_ENDPOINTS.ecommerce.returnReq(circleId)}?suborderId=${suborderId}&page=${page}&length=${length}`,
  );
  return data;
};

export const createRefundFn = async (
  payload: TRefundMutationDTO,
): Promise<any> => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post(API_ENDPOINTS.ecommerce.refund, {
    circleId,
    ...payload,
  });
  return data;
};

export const concludeReturnRequestFn = async (
  payload: TReturnRequestConcludeDTO,
): Promise<any> => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post(
    API_ENDPOINTS.ecommerce.returnConclude,
    {
      circleId,
      requestId: payload.request_id,
      decision_status: payload.action,
    },
  );
  return data;
};

/**
 * Hook for fetching return requests for a suborder.
 */
export const useGetReturnRequests = (
  suborderId: string,
  page?: number,
  length?: number,
) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: refundQueryKeys.returnRequests(
      circleId,
      suborderId,
      page,
      length,
    ),
    queryFn: () => fetchReturnRequests(circleId, suborderId, page, length),
    enabled: !!circleId && !!suborderId,
    placeholderData: keepPreviousData,
  });
};

/**
 * Hook for creating a refund.
 */
export const useCreateRefund = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: createRefundFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Refund Created",
        text: "Refund request has been created successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: orderQueryKeys.detail(circleId, variables.orderId),
      });
    },
  });
};

/**
 * Hook for concluding a return request.
 */
export const useConcludeReturnRequest = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: concludeReturnRequestFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Request Updated",
        text: "Return request has been concluded successfully.",
      });
      queryClient.invalidateQueries({
        queryKey: orderQueryKeys.detail(circleId, variables.order_id),
      });
    },
  });
};
