// hooks/api/contactus/queries.tsx
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TContactUsResponse, TContactFilters } from "./types";

export const contactQueryKeys = {
  list: (circleId: string, filters: Partial<TContactFilters>) =>
    ["contact-us", circleId, filters] as const,
};

export const fetchContactUs = async (
  filters: TContactFilters,
): Promise<TContactUsResponse> => {
  const { data } = await apiRequest.get<TContactUsResponse>(
    API_ENDPOINTS.utils.contactUs,
    { params: filters },
  );
  return data;
};

export const useGetContactUs = (filters: TContactFilters) => {
  return useQuery({
    queryKey: contactQueryKeys.list(filters.circleId, filters),
    queryFn: () => fetchContactUs(filters),
    enabled: !!filters.circleId,
    placeholderData: keepPreviousData,
  });
};
