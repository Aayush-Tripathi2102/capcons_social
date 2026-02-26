// hooks/api/exports/queries.tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TOrderExcelExportPayload,
  TProductExcelExportPayload,
  TPromoExcelExportPayload,
  TExportResponse,
} from "./types";

export const excelExportStandaloneKeys = {
  exportOrdersExcel: "export-orders-excel",
  exportProductsExcel: "export-products-excel",
  exportPromosExcel: "export-promos-excel",
};

export const exportOrdersExcelFn = async (
  payload: TOrderExcelExportPayload,
): Promise<TExportResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TExportResponse>(
    "orders/excelexport",
    { ...payload, circle_id: ActiveCircleId },
  );
  return data;
};

export const exportProductsExcelFn = async (
  payload: TProductExcelExportPayload,
): Promise<TExportResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TExportResponse>(
    `product/product/excel/${ActiveCircleId}`,
    payload,
  );
  return data;
};

export const exportPromosExcelFn = async (
  payload: TPromoExcelExportPayload,
): Promise<TExportResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post<TExportResponse>(
    "utils/promo/export",
    { ...payload, circle_id: ActiveCircleId },
  );
  return data;
};

export const useExportOrdersExcel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: exportOrdersExcelFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Orders Exported",
        text: "Your orders Excel file has been successfully generated.",
      });
      queryClient.invalidateQueries({
        queryKey: [excelExportStandaloneKeys.exportOrdersExcel],
      });
    },
  });
};

export const useExportProductsExcel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: exportProductsExcelFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Products Exported",
        text: "Your products Excel file has been successfully generated.",
      });
      queryClient.invalidateQueries({
        queryKey: [excelExportStandaloneKeys.exportProductsExcel],
      });
    },
  });
};

export const useExportPromosExcel = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: exportPromosExcelFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Promos Exported",
        text: "Your promos Excel file has been successfully generated.",
      });
      queryClient.invalidateQueries({
        queryKey: [excelExportStandaloneKeys.exportPromosExcel],
      });
    },
  });
};
