// hooks/api/coupons/queries.tsx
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
  TCouponsResponse,
  TCreateCouponRequest,
  TCreateBuyXGetYRequest,
  TGetPromosByCircleIdRequest,
  TGetPromoByIdSuccessResponse,
  TUpdatePromo,
  TPromo,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const couponQueryKeys = {
  list: (circleId: string, filters?: TGetPromosByCircleIdRequest) =>
    ["coupons", circleId, filters] as const,
  detail: (circleId: string, promoId: string) =>
    ["coupon", circleId, promoId] as const,
};

function buildPromoQueryParams(filters?: TGetPromosByCircleIdRequest) {
  const params = new URLSearchParams();
  if (!filters) return params;

  const appendIfDefined = (key: string, value?: string | number | boolean) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  };

  appendIfDefined("active", filters.active);
  appendIfDefined("page", filters.page);
  appendIfDefined("length", filters.length);
  appendIfDefined("type", filters.type);
  appendIfDefined("is_active", filters.is_active);
  appendIfDefined("startDate", filters.startDate);
  appendIfDefined("endDate", filters.endDate);
  appendIfDefined("code", filters.code);
  appendIfDefined("sort", filters.sort);

  return params;
}

export const fetchCoupons = async (
  circleId: string,
  filters?: TGetPromosByCircleIdRequest,
): Promise<TCouponsResponse> => {
  const params = buildPromoQueryParams(filters);
  const queryString = params.toString();
  const { data } = await apiRequest.get<TCouponsResponse>(
    `utils/promo/circle/${circleId}${queryString ? `?${queryString}` : ""}`,
  );
  return data;
};

export const fetchPromoById = async (
  promoId: string,
  circleId: string,
): Promise<TGetPromoByIdSuccessResponse> => {
  const { data } = await apiRequest.get<TGetPromoByIdSuccessResponse>(
    `utils/promo/${promoId}?circle_id=${circleId}`,
  );
  return data;
};

export const createAmountOffCoupon = async (
  payload: TCreateCouponRequest,
): Promise<TCouponsResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TCouponsResponse>(
    `utils/promo/coupon`,
    {
      ...payload,
      circle_id: ActiveCircleId,
    },
  );
  return data;
};

export const createBuyXGetY = async (
  payload: TCreateBuyXGetYRequest,
): Promise<TCouponsResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TCouponsResponse>(
    `utils/promo/buyxgety`,
    { ...payload, circle_id: ActiveCircleId },
  );
  return data;
};

export const updateCouponStatus = async (
  couponData: TUpdatePromo,
): Promise<TCouponsResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.patch<TCouponsResponse>(
    `utils/promo/${couponData.code.trim()}?circle_id=${ActiveCircleId}`,
    couponData.updateData,
  );
  return data;
};

export const useGetCoupons = (
  filters?: TGetPromosByCircleIdRequest,
  options: Omit<
    UseQueryOptions<TCouponsResponse, Error, TCouponsResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: couponQueryKeys.list(ActiveCircleId, filters),
    queryFn: () => fetchCoupons(ActiveCircleId, filters),
    enabled: !!ActiveCircleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetPromoById = (
  promoId: string,
  options: Omit<
    UseQueryOptions<TGetPromoByIdSuccessResponse, Error, TPromo>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: couponQueryKeys.detail(ActiveCircleId, promoId),
    queryFn: () => fetchPromoById(promoId, ActiveCircleId),
    select: (data) => data.data,
    enabled: !!ActiveCircleId && !!promoId,
    ...options,
  });
};

export const useCreateAmountOffCoupon = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAmountOffCoupon,
    onSuccess: (data, variables) => {
      createNotification({
        type: "success",
        title: "Coupon Created",
        text: `Coupon "${variables.promo_code}" created successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const useCreateBuyXGetY = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBuyXGetY,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Offer Created",
        text: "Buy X Get Y offer created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};

export const useUpdateCouponStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCouponStatus,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Coupon Updated",
        text: "Coupon status updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["coupons"] });
    },
  });
};
