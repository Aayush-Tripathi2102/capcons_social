// hooks/api/faq/queries.tsx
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
  TFaq,
  TFaqResponse,
  TFaqCategoryResponse,
  TFaqFilters,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";

export const faqQueryKeys = {
  list: (filters: TFaqFilters) => ["faqs", filters] as const,
  categories: (circleId: string) => ["faq-categories", circleId] as const,
  detail: (id: string) => ["faq", id] as const,
};

export const fetchFaqs = async (
  filters: TFaqFilters,
  circleId: string,
): Promise<TFaqResponse> => {
  const params = new URLSearchParams();
  if (filters.page) params.append("page", filters.page.toString());
  if (filters.length) params.append("length", filters.length.toString());
  if (filters.search) params.append("search", filters.search);
  if (filters.category_id) params.append("category_id", filters.category_id);
  if (filters.enabled !== undefined)
    params.append("enabled", String(filters.enabled));

  const { data } = await apiRequest.get<TFaqResponse>(
    `${API_ENDPOINTS.utils.faqs}?${params.toString()}&circleId=${circleId}`,
  );
  return data;
};

export const fetchFaqCategories = async (
  circleId: string,
): Promise<TFaqCategoryResponse> => {
  const { data } = await apiRequest.get<TFaqCategoryResponse>(
    `${API_ENDPOINTS.utils.faqCategories}?circleId=${circleId}`,
  );
  return data;
};

export const fetchFaqById = async (id: string): Promise<TFaq> => {
  const { data } = await apiRequest.get<{ data: TFaq }>(
    API_ENDPOINTS.utils.faqDetail(id),
  );
  return data.data;
};

export const createFaqFn = async (payload: Partial<TFaq>): Promise<TFaq> => {
  const { data } = await apiRequest.post<{ data: TFaq[] }>(
    API_ENDPOINTS.utils.faqBase,
    {
      data: payload,
    },
  );
  return data.data[0];
};

export const updateFaqFn = async ({
  id,
  updates,
}: {
  id: string;
  updates: Partial<TFaq>;
}): Promise<TFaq> => {
  const { data } = await apiRequest.put<{ data: TFaq[] }>(
    API_ENDPOINTS.utils.faqDetail(id),
    updates,
  );
  return data.data[0];
};

export const deleteFaqFn = async (id: string): Promise<boolean> => {
  const { status } = await apiRequest.delete(API_ENDPOINTS.utils.faqDetail(id));
  return status === 200;
};

export const createFaqCategoryFn = async (payload: {
  category: string;
  slug: string;
  description: string;
  enabled: boolean;
  circle_id: string;
}) => {
  const { data } = await apiRequest.post<{ data: any[] }>(
    API_ENDPOINTS.utils.faqCategory,
    { data: payload },
  );
  return data.data[0];
};

export const useGetFaqs = (
  filters: TFaqFilters,
  circleId: string,
  options: Omit<
    UseQueryOptions<TFaqResponse, Error, TFaqResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: faqQueryKeys.list(filters),
    queryFn: () => fetchFaqs(filters, circleId),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    ...options,
  });
};

export const useGetFaqCategories = (
  options: Omit<
    UseQueryOptions<TFaqCategoryResponse, Error, TFaqCategoryResponse>,
    "queryKey" | "queryFn"
  > = {},
) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: faqQueryKeys.categories(circleId),
    queryFn: () => fetchFaqCategories(circleId),
    enabled: !!circleId,
    ...options,
  });
};

export const useGetFaqById = (
  id: string,
  options: Omit<
    UseQueryOptions<TFaq, Error, TFaq>,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: faqQueryKeys.detail(id),
    queryFn: () => fetchFaqById(id),
    enabled: !!id,
    ...options,
  });
};

export const useCreateFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFaqFn,
    onSuccess: () => {
      createNotification({ title: "FAQ Created", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
    },
  });
};

export const useUpdateFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateFaqFn,
    onSuccess: (_, { id }) => {
      createNotification({ title: "FAQ Updated", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
      queryClient.invalidateQueries({ queryKey: faqQueryKeys.detail(id) });
    },
  });
};

export const useDeleteFaq = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteFaqFn,
    onSuccess: () => {
      createNotification({ title: "FAQ Deleted", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["faqs"] });
    },
  });
};

export const useCreateFaqCategory = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createFaqCategoryFn,
    onSuccess: () => {
      createNotification({ title: "Category Created", type: "success" });
      queryClient.invalidateQueries({ queryKey: ["faq-categories"] });
    },
  });
};
