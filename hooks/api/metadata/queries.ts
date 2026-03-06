// hooks/api/metadata/queries.ts
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { TMetadataResponse } from "./types";

/* -------------------------------------------------------------------------- */
/*                            Query Key Setup                                 */
/* -------------------------------------------------------------------------- */

export const metadataStandaloneKeys = {
  all: "metadata",
} as const;

export const metadataQueryKeys = {
  all: [metadataStandaloneKeys.all] as const,
  detail: (url: string | null) => [...metadataQueryKeys.all, { url }] as const,
};

/* -------------------------------------------------------------------------- */
/*                            Fetch Functions                                 */
/* -------------------------------------------------------------------------- */

/**
 * Fetches metadata for a given URL.
 */
export const fetchMetadata = async (
  url: string | null,
): Promise<TMetadataResponse | null> => {
  if (!url) return null;

  try {
    const { data } = await apiRequest.get<TMetadataResponse>(
      `/metadata?url=${encodeURIComponent(url)}`,
    );
    return data;
  } catch (error) {
    console.error("Error fetching metadata:", error);
    return null;
  }
};

/* -------------------------------------------------------------------------- */
/*                               Query Hooks                                  */
/* -------------------------------------------------------------------------- */

/**
 * useMetadata hook for fetching and caching link preview metadata.
 * Uses TanStack Query for automatic caching and reactivity.
 *
 * @param url - The URL to fetch metadata for.
 */
export const useMetadata = (url: string | null) => {
  return useQuery({
    queryKey: metadataQueryKeys.detail(url),
    queryFn: () => fetchMetadata(url),
    enabled: !!url,
    staleTime: 1000 * 60 * 60, // Consider metadata fresh for 1 hour
    gcTime: 1000 * 60 * 60 * 24, // Keep in cache for 24 hours
    retry: 1,
    refetchOnWindowFocus: false,
    select: (data) => {
      if (!data) return null;
      // Discard useless summary cards with no useful content
      if (data.cardKind === "summary" && !data.title && !data.image) {
        return null;
      }
      return data;
    },
  });
};
