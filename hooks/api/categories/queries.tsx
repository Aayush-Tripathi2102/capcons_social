// hooks/api/categories/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  keepPreviousData,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TCategoriesResponse,
  TCategory,
  TCategoriesFilter,
  TUpdateCategoryDTO,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const categoryQueryKeys = {
  list: (circleId: string, filters: Partial<TCategoriesFilter>) =>
    ["categories", circleId, filters] as const,
  infinite: (circleId: string) => ["categories", "infinite", circleId] as const,
  detail: (circleId: string, slug: string) =>
    ["category", circleId, slug] as const,
};

function buildCategoryQueryParams(
  filters: Partial<TCategoriesFilter>,
): URLSearchParams {
  const params = new URLSearchParams();
  const appendIfDefined = (key: string, value?: string | number | boolean) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  };

  appendIfDefined("page", filters.page);
  appendIfDefined("length", filters.length);
  appendIfDefined("sort", filters.sort ?? "");
  appendIfDefined("startDate", filters.startDate);
  appendIfDefined("endDate", filters.endDate);
  appendIfDefined("brand", filters.brand);
  appendIfDefined("gender", filters.gender);
  appendIfDefined("getproductinfo", filters.getProductInfo);
  appendIfDefined("name", filters.name);
  appendIfDefined("parent", filters.parent);
  appendIfDefined("isparent", filters.isParent);

  return params;
}

export const fetchCategories = async (
  circleId: string,
  filters: Partial<TCategoriesFilter>,
): Promise<TCategoriesResponse> => {
  const params = buildCategoryQueryParams(filters);
  const { data } = await apiRequest.get<TCategoriesResponse>(
    `${API_ENDPOINTS.utils.categories(circleId)}&${params.toString()}`,
  );
  return data;
};

export const fetchCategoryBySlug = async (
  circleId: string,
  slug: string,
): Promise<TCategory> => {
  const { data } = await apiRequest.get<TCategory>(
    `${API_ENDPOINTS.utils.categoryDetail(slug)}?circle_id=${circleId}`,
  );
  return data;
};

export const updateCategoryFn = async (
  categoryId: string,
  payload: TUpdateCategoryDTO,
): Promise<TApiBaseResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.put<TApiBaseResponse>(
    API_ENDPOINTS.utils.categoryBase(categoryId),
    { ...payload, circle_id: ActiveCircleId },
  );
  return data;
};

export const updateProductCategoryFn = async (payload: {
  slug: string;
  add_productId: string[];
  remove_productId: string[];
}): Promise<TApiBaseResponse> => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.put<TApiBaseResponse>(
    API_ENDPOINTS.ecommerce.productCategoryUpdate(payload.slug),
    { ...payload, circle_id: ActiveCircleId },
  );
  return data;
};

export const deleteCategoryFn = async (
  id: string,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.delete<TApiBaseResponse>(
    API_ENDPOINTS.utils.categoryBase(id),
  );
  return data;
};

export const useGetCategories = (
  filters: TCategoriesFilter,
  options: Omit<
    UseQueryOptions<TCategoriesResponse, Error, TCategoriesResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: categoryQueryKeys.list(filters.circleId, filters),
    queryFn: () => fetchCategories(filters.circleId, filters),
    enabled: !!filters.circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetCategoryBySlug = (
  circleId: string,
  slug: string,
  options: Omit<
    UseQueryOptions<TCategory, Error, TCategory>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: categoryQueryKeys.detail(circleId, slug),
    queryFn: () => fetchCategoryBySlug(circleId, slug),
    enabled: !!circleId && !!slug,
    ...options,
  });
};

export const useCategoriesListsScroll = () => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useInfiniteQuery({
    queryKey: categoryQueryKeys.infinite(ActiveCircleId),
    enabled: !!ActiveCircleId,
    initialPageParam: 1,
    queryFn: ({ pageParam = 1 }) =>
      fetchCategories(ActiveCircleId, {
        page: pageParam,
        length: 10,
        getProductInfo: true,
      }),
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.data.length === 10 ? allPages.length + 1 : undefined;
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: TUpdateCategoryDTO;
    }) => updateCategoryFn(id, payload),
    onSuccess: () => {
      createNotification({ title: "Category Updated", type: "success" });
      queryClient.invalidateQueries({
        queryKey: categoryQueryKeys.list(ActiveCircleId, {}),
      });
    },
  });
};

export const useUpdateProductCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateProductCategoryFn,
    onSuccess: () => {
      createNotification({ title: "Products Updated", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCategoryFn(id),
    onSuccess: () => {
      createNotification({ title: "Category Deleted", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
};
