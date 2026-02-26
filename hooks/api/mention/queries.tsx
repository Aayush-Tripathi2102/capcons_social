// hooks/api/mention/queries.tsx
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { TMentionResponse } from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const mentionStandaloneKeys = {
  all: "mentions",
} as const;

export const mentionQueryKeys = {
  search: (filters: { search: string; page: number; length: number }) =>
    [mentionStandaloneKeys.all, filters] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchMentions = async (params: {
  search: string;
  page: number;
  length: number;
}): Promise<TMentionResponse> => {
  const { data } = await apiRequest.get<TMentionResponse>(
    `${API_ENDPOINTS.users.taggable}?page=${params.page}&length=${params.length}&search=${params.search}`,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

// Note: Not using Suspense here as Mention search is typically used in autocomplete
export const useGetMentions = (
  params: { search: string; page: number; length: number },
  options: Omit<
    UseQueryOptions<
      TMentionResponse,
      Error,
      TMentionResponse,
      ReturnType<typeof mentionQueryKeys.search>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: mentionQueryKeys.search(params),
    queryFn: () => fetchMentions(params),
    enabled: params.search.length > 0,
    staleTime: 1000 * 60,
    ...options,
  });
};
