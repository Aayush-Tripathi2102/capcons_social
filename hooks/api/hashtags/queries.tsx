// hooks/api/hashtags/queries.tsx
import { useQuery, UseQueryOptions } from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { THashtagResponse } from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const hashtagStandaloneKeys = {
  all: "hashtags",
} as const;

export const hashtagQueryKeys = {
  search: (filters: { search: string; page: number; length: number }) =>
    [hashtagStandaloneKeys.all, filters] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchHashtags = async (params: {
  search: string;
  page: number;
  length: number;
}): Promise<THashtagResponse> => {
  const { data } = await apiRequest.get<THashtagResponse>(
    `${API_ENDPOINTS.ugc.hashtags}?page=${params.page}&length=${params.length}&search=${params.search}`,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

// Note: Not using Suspense here because Hashtag search is often used in inputs/autocomplete
export const useGetHashtags = (
  params: { search: string; page: number; length: number },
  options: Omit<
    UseQueryOptions<
      THashtagResponse,
      Error,
      THashtagResponse,
      ReturnType<typeof hashtagQueryKeys.search>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useQuery({
    queryKey: hashtagQueryKeys.search(params),
    queryFn: () => fetchHashtags(params),
    enabled: params.search.trim().length > 0,
    staleTime: 1000 * 60,
    ...options,
  });
};
