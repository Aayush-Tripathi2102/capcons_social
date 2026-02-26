// hooks/api/ecommerce/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  useInfiniteQuery,
  keepPreviousData,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TProduct,
  TProductFilters,
  TProductListResponse,
  TProductDetailResponse,
  TProductUI,
  TBulkProductDTO,
  TProductUpdateBools,
  TUpdateProductVariantDTO,
} from "./types";

export const productQueryKeys = {
  list: (circleId: string, filters: TProductFilters) =>
    ["products", circleId, filters] as const,
  detail: (circleId: string, slug: string) =>
    ["product", circleId, slug] as const,
};

function buildProductQueryParams(filters: TProductFilters): URLSearchParams {
  const params = new URLSearchParams();
  const appendIfDefined = (key: string, value?: any) => {
    if (value !== undefined && value !== null && value !== "") {
      params.append(key, String(value));
    }
  };

  if (filters.searchKey && filters.searchQuery) {
    params.append(filters.searchKey, filters.searchQuery);
  }

  appendIfDefined("page", filters.page);
  appendIfDefined("length", filters.length);
  appendIfDefined("sort", filters.sort);
  appendIfDefined("search", filters.search);
  appendIfDefined("minPrice", filters.minRange);
  appendIfDefined("maxPrice", filters.maxRange);
  appendIfDefined("brand", filters.brand);
  appendIfDefined("category", filters.category);
  appendIfDefined("article_code", filters.articleCode);
  appendIfDefined("title", filters.title);
  appendIfDefined("published", filters.published);
  appendIfDefined("bestseller", filters.bestseller);
  appendIfDefined("exclusive", filters.exclusive);
  appendIfDefined("new_arrival", filters.new_arrival);

  return params;
}

export const fetchProducts = async (
  circleId: string,
  filters: TProductFilters,
): Promise<TProductListResponse> => {
  const params = buildProductQueryParams(filters);
  const hasSearchQuery = !!filters.search?.trim();

  // Use Elastic Search if searching
  const endpoint = hasSearchQuery
    ? API_ENDPOINTS.ecommerce.orderSearch // Verify if this is the correct search for products
    : API_ENDPOINTS.ecommerce.products(circleId);

  if (hasSearchQuery) {
    const isProd = process.env.NODE_ENV === "production";
    params.append("index", `${circleId}-p-${isProd ? "prod" : "stage"}`);
    params.append("is_dashb", "true");
  }

  const { data } = await apiRequest.get<TProductListResponse>(
    `${endpoint}?${params.toString()}`,
  );
  return data;
};

export const fetchProductBySlug = async (
  circleId: string,
  slug: string,
): Promise<TProduct> => {
  const { data } = await apiRequest.get<TProductDetailResponse>(
    `product/product/slug/${circleId}/${slug}`,
  );
  return data.data;
};

/* -------------------------------------------------------------------------- */
/*                               Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const exportProductsFn = async (payload: { productIds: string[] }) => {
  const ActiveCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.post(
    API_ENDPOINTS.ecommerce.productsExcel,
    {
      ...payload,
      circle_id: ActiveCircleId,
    },
  );
  return data;
};

export const useGetProducts = (filters: TProductFilters) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: productQueryKeys.list(circleId, filters),
    queryFn: () => fetchProducts(circleId, filters),
    enabled: !!circleId,
    placeholderData: keepPreviousData,
    select: (
      data,
    ): { products: TProductUI[]; count: number; variantCount: number } => {
      const products = data.data.products || [];
      return {
        products: products.map((p) => ({
          id: p._id,
          productId: p._id,
          productName: p.title,
          articlecode: p.article_code,
          category: p.category,
          slug: p.slug,
          published: p.published,
          is_bestseller: p.bestseller,
          total_sold: p.total_sold,
          total_quantity: p.total_quantity,
          created_at: p.created_at,
          last_edited_at: p.last_edited_at,
          brand: p.brand,
          images: p.images,
          gender: p.gender,
          quantity: p.total_quantity.toString(),
          related_products: p.related_products,
          variants: p.variants,
          extraData: p.extra_fields,
          new_arrival: p.new_arrival,
          exclusive: p.exclusive,
        })),
        count: data.meta?.count ?? 0,
        variantCount: data.meta?.variantcount ?? 0,
      };
    },
  });
};

export const useGetProductDetail = (slug: string) => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useQuery({
    queryKey: productQueryKeys.detail(circleId, slug),
    queryFn: () => fetchProductBySlug(circleId, slug),
    enabled: !!circleId && !!slug,
  });
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useUpdateProductBools = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: (payload: {
      productIdAr: string[];
      updateData: Omit<TProductUpdateBools, "circle_id" | "productId">;
    }) =>
      Promise.all(
        payload.productIdAr.map((id) =>
          apiRequest.patch(API_ENDPOINTS.ecommerce.updateProductBool, {
            productId: id,
            ...payload.updateData,
            circle_id: circleId,
          }),
        ),
      ),
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Product Updated",
        text: "Product status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};

export const useUpdateProductVariants = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: (payload: {
      multivarant_id: string[];
      updateData: Omit<TUpdateProductVariantDTO, "circle_id" | "id">;
    }) =>
      Promise.all(
        payload.multivarant_id.map((id) =>
          apiRequest.patch(API_ENDPOINTS.ecommerce.updateMultiVariants, {
            id,
            ...payload.updateData,
            circle_id: circleId,
          }),
        ),
      ),
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Variants Updated",
        text: "Product variants updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};

export const useBulkInsertProducts = () => {
  const queryClient = useQueryClient();
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  return useMutation({
    mutationFn: (payload: Omit<TBulkProductDTO, "circle_id">) =>
      apiRequest.post(API_ENDPOINTS.ecommerce.productsExcel, {
        ...payload,
        circle_id: circleId,
      }),
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Products Imported",
        text: "Bulk import process started successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });
};
