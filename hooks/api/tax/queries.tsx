// hooks/api/tax/queries.tsx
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
  THsnListResponse,
  THsnCode,
  TCreateHsnDTO,
  TUpdateHsnDTO,
  TSellerTaxConfigListResponse,
  TCreateSellerTaxConfigDTO,
  TUpdateSellerTaxConfigDTO,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const taxQueryKeys = {
  hsnList: (circleId: string) => ["tax", "hsn-list", circleId] as const,
  hsnDetail: (circleId: string, id: string) =>
    ["tax", "hsn", circleId, id] as const,
  sellerConfig: (circleId: string) =>
    ["tax", "seller-config", circleId] as const,
};

/* -------------------------------------------------------------------------- */
/*                                Fetch APIs                                  */
/* -------------------------------------------------------------------------- */

export const fetchHsnList = async (
  circleId: string,
): Promise<THsnListResponse> => {
  const { data } = await apiRequest.get<THsnListResponse>(
    API_ENDPOINTS.tax.hsnList(circleId),
  );
  return data;
};

export const fetchSingleHsn = async (
  circleId: string,
  hsnId: string,
): Promise<THsnCode> => {
  const { data } = await apiRequest.get<THsnListResponse>(
    API_ENDPOINTS.tax.hsnList(circleId),
    { params: { hsn_id: hsnId } },
  );
  return data.data[0];
};

export const fetchSellerTaxConfig = async (
  circleId: string,
): Promise<TSellerTaxConfigListResponse> => {
  const { data } = await apiRequest.get<TSellerTaxConfigListResponse>(
    API_ENDPOINTS.tax.sellerConfig(circleId),
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                                 Mutations                                  */
/* -------------------------------------------------------------------------- */

export const createHsnFn = async (
  circleId: string,
  payload: TCreateHsnDTO,
): Promise<THsnCode> => {
  const { data } = await apiRequest.post<THsnCode>(
    API_ENDPOINTS.tax.hsnList(circleId),
    payload,
  );
  return data;
};

export const updateHsnFn = async (
  payload: TUpdateHsnDTO,
): Promise<THsnCode> => {
  const { data } = await apiRequest.patch<THsnCode>(
    API_ENDPOINTS.tax.hsnDetail(payload.hsn_id),
    { tax_brackets: payload.tax_brackets },
  );
  return data;
};

export const createSellerTaxConfigFn = async (
  circleId: string,
  payload: TCreateSellerTaxConfigDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>(
    API_ENDPOINTS.tax.sellerConfig(circleId),
    payload,
  );
  return data;
};

export const updateSellerTaxConfigFn = async (
  payload: TUpdateSellerTaxConfigDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    API_ENDPOINTS.tax.sellerConfigDetail(payload.id),
    { tax_objects: payload.tax_objects },
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                                Query Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useGetHsnList = () => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: taxQueryKeys.hsnList(circleId),
    queryFn: () => fetchHsnList(circleId),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
  });
};

export const useGetSingleHsn = (
  hsnId: string,
  options: Omit<UseQueryOptions<THsnCode>, "queryKey" | "queryFn"> = {},
) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: taxQueryKeys.hsnDetail(circleId, hsnId),
    queryFn: () => fetchSingleHsn(circleId, hsnId),
    enabled: !!circleId && !!hsnId,
    ...options,
  });
};

export const useGetSellerTaxConfig = () => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: taxQueryKeys.sellerConfig(circleId),
    queryFn: () => fetchSellerTaxConfig(circleId),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
  });
};

/* -------------------------------------------------------------------------- */
/*                               Mutation Hooks                               */
/* -------------------------------------------------------------------------- */

export const useCreateHsn = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: (payload: TCreateHsnDTO) => createHsnFn(circleId, payload),
    onSuccess: () => {
      createNotification({
        title: "HSN Created",
        type: "success",
        text: "HSN code created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["tax"] });
    },
  });
};

export const useUpdateHsn = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateHsnFn,
    onSuccess: () => {
      createNotification({
        title: "HSN Updated",
        type: "success",
        text: "HSN code updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["tax"] });
    },
  });
};

export const useCreateSellerTaxConfig = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: (payload: TCreateSellerTaxConfigDTO) =>
      createSellerTaxConfigFn(circleId, payload),
    onSuccess: () => {
      createNotification({
        title: "Tax Config Created",
        type: "success",
        text: "Seller tax configuration created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["tax"] });
    },
  });
};

export const useUpdateSellerTaxConfig = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateSellerTaxConfigFn,
    onSuccess: () => {
      createNotification({
        title: "Tax Config Updated",
        type: "success",
        text: "Seller tax configuration updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["tax"] });
    },
  });
};
