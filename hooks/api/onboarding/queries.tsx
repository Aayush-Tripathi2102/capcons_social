import {
  useMutation,
  useSuspenseQuery,
  UseSuspenseQueryOptions,
} from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TApiBaseResponse } from "../shared/types";
import { TInterestResponse, TSaveInterestsDTO } from "./types";

/* -------------------------------------------------------------------------- */
/*                             Query Key Setup                                */
/* -------------------------------------------------------------------------- */

export const onboardingStandaloneKeys = {
  interests: "interests",
} as const;

export const onboardingQueryKeys = {
  interests: () => [onboardingStandaloneKeys.interests] as const,
};

/* -------------------------------------------------------------------------- */
/*                             Fetch Functions                                */
/* -------------------------------------------------------------------------- */

export const fetchInterests = async (
  length: number = 64,
): Promise<TInterestResponse> => {
  if (typeof window === "undefined") {
    return { interests: [], total: 0, status: "success", message: "SSR" };
  }
  const { data } = await apiRequest.get<TInterestResponse>(
    `${API_ENDPOINTS.utils.interests}?length=${length}`,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                              Query Hooks                                   */
/* -------------------------------------------------------------------------- */

export const useGetInterests = (
  length: number = 64,
  options: Omit<
    UseSuspenseQueryOptions<
      TInterestResponse,
      Error,
      TInterestResponse,
      ReturnType<typeof onboardingQueryKeys.interests>
    >,
    "queryKey" | "queryFn"
  > = {},
) => {
  return useSuspenseQuery({
    queryKey: onboardingQueryKeys.interests(),
    queryFn: () => fetchInterests(length),
    ...options,
  });
};

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const saveInterestsFn = async (
  payload: TSaveInterestsDTO,
): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.patch<TApiBaseResponse>(
    API_ENDPOINTS.users.interests,
    payload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useSaveInterests = () => {
  return useMutation({
    mutationFn: saveInterestsFn,
  });
};
