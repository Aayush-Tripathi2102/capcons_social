// hooks/api/blog/queries.tsx
import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
  keepPreviousData,
} from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { createNotification } from "@/components/notifications/notifications";
import { localStorageService } from "@/lib/localStorage";
import type {
  TBlog,
  TBlogFilters,
  TBlogListResponse,
  TBlogBySlugResponse,
  TBlogResponse,
} from "./types";

export const blogQueryKeys = {
  list: (circleId: string, filters: TBlogFilters) =>
    ["blogs", circleId, filters] as const,
  detail: (slug: string) => ["blog", slug] as const,
};

/**
 * Fetch blogs with full filtering logic (preserved from legacy).
 */
export const fetchBlogs = async (
  circleId: string,
  filters: TBlogFilters,
): Promise<TBlogListResponse> => {
  const params = new URLSearchParams();

  if (filters.page) params.append("page", filters.page.toString());
  if (filters.length) params.append("length", filters.length.toString());
  if (filters.startDate) params.append("startDate", filters.startDate);
  if (filters.search) params.append("search", filters.search);
  if (filters.status) params.append("status", filters.status);
  if (filters.category) params.append("category", filters.category);
  if (filters.tags?.length) {
    filters.tags.forEach((tag) => params.append("tags", tag));
  }

  const { data } = await apiRequest.get<TBlogListResponse>(
    `${API_ENDPOINTS.blog.list(circleId)}?${params.toString()}`,
  );
  return data;
};

export const fetchBlogBySlug = async (slug: string): Promise<TBlog> => {
  const { data } = await apiRequest.get<TBlogBySlugResponse>(
    API_ENDPOINTS.blog.detail(slug),
  );
  return data.data;
};

export const createBlogFn = async (payload: Partial<TBlog>): Promise<TBlog> => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  const userId = localStorageService.getActiveUserId() ?? "";
  const userName = localStorageService.getActiveUserUsername() ?? "";

  const { data } = await apiRequest.post<TBlogBySlugResponse>(
    API_ENDPOINTS.blog.base,
    {
      data: {
        ...payload,
        circle_id: circleId,
        is_featured: false,
        is_top_blog: false,
        author_name: userName,
        author_desc: "",
        author_id: userId,
      },
    },
  );
  return data.data;
};

export const updateBlogFn = async (payload: {
  old_slug: string;
  blog_data: Partial<TBlog>;
}): Promise<TBlog> => {
  const circleId = localStorageService.getActiveWorkspaceId() ?? "";
  const { data } = await apiRequest.put<TBlogResponse>(
    API_ENDPOINTS.blog.base,
    {
      blog_data: { ...payload.blog_data, circle_id: circleId },
      old_slug: payload.old_slug,
    },
  );
  return data.data[0];
};

export const deleteBlogFn = async (slug: string): Promise<boolean> => {
  const { status } = await apiRequest.delete(
    `${API_ENDPOINTS.blog.base}/${slug}`,
  );
  return status === 200;
};

/**
 * Hook for fetching blogs with filters.
 */
export const useGetBlogs = (circleId: string, filters: TBlogFilters) => {
  return useQuery({
    queryKey: blogQueryKeys.list(circleId, filters),
    queryFn: () => fetchBlogs(circleId, filters),
    placeholderData: keepPreviousData,
    enabled: !!circleId,
  });
};

/**
 * Hook for fetching a single blog by slug.
 */
export const useGetBlogBySlug = (
  slug: string,
  options?: Omit<
    UseQueryOptions<
      TBlog,
      Error,
      TBlog,
      ReturnType<typeof blogQueryKeys.detail>
    >,
    "queryKey" | "queryFn"
  >,
) => {
  return useQuery({
    queryKey: blogQueryKeys.detail(slug),
    queryFn: () => fetchBlogBySlug(slug),
    enabled: !!slug,
    ...options,
  });
};

export const useCreateBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createBlogFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Blog Created",
        text: "Your blog has been successfully created!",
      });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};

export const useUpdateBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateBlogFn,
    onSuccess: (_, variables) => {
      createNotification({
        type: "success",
        title: "Blog Updated",
        text: `Your blog "${variables.blog_data.title || "details"}" has been successfully updated!`,
      });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
      queryClient.invalidateQueries({
        queryKey: blogQueryKeys.detail(variables.old_slug),
      });
      if (variables.blog_data.slug) {
        queryClient.invalidateQueries({
          queryKey: blogQueryKeys.detail(variables.blog_data.slug),
        });
      }
    },
  });
};

export const useDeleteBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteBlogFn,
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Blog Deleted",
        text: "The blog has been successfully deleted.",
      });
      queryClient.invalidateQueries({ queryKey: ["blogs"] });
    },
  });
};
