// hooks/api/integrations/queries.tsx
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type {
  TIntegrationEnableResponse,
  TIntegrationDataResponse,
  TNormalizedIntegrationDetails,
  TIntegrationDetails,
} from "./types";

export const integrationsQueryKeys = {
  enabled: (circleId: string) => ["integrations", "enabled", circleId] as const,
  data: (circleId: string) => ["integrations", "data", circleId] as const,
};

export const fetchEnableIntegrations = async (
  circleId: string,
): Promise<TIntegrationEnableResponse> => {
  const { data } = await apiRequest.get<TIntegrationEnableResponse>(
    API_ENDPOINTS.integrations.enabled(circleId),
  );
  return data;
};

export const fetchIntegrationData = async (
  circleId: string,
): Promise<TIntegrationDataResponse> => {
  const { data } = await apiRequest.get<TIntegrationDataResponse>(
    API_ENDPOINTS.integrations.data(circleId),
    {
      headers: {
        "X-Service-Secret": `dummypassall`,
      },
    },
  );
  return data;
};

export const normalizeIntegrationDetails = (
  details: TIntegrationDetails,
): TNormalizedIntegrationDetails => {
  return {
    sendgrid_api: details.sendgrid_api,
    ga4: details.ga4,
    meta_pixel_summary: details.meta_pixel_summary,
    stripe: {
      secret: details.stripe_secret,
      webhook_secret: details.stripe_webhook_secret,
    },
    razorpay: {
      key: details.razorpay_key,
      salt: details.razorpay_salt,
    },
    payu: {
      key: details.payu_key,
      salt: details.payu_salt,
    },
    gokwik: details.gokwik,
    moengage: details.moengage,
    ses: details.ses,
  };
};

export const useGetEnabledIntegrationByName = <
  TName extends keyof TIntegrationEnableResponse["integrations"],
>(
  circleId: string,
  integrationName: TName,
) => {
  return useQuery({
    queryKey: [...integrationsQueryKeys.enabled(circleId), integrationName],
    queryFn: () => fetchEnableIntegrations(circleId),
    enabled: !!circleId,
    staleTime: 5 * 60 * 1000,
    select: (data) => data.integrations[integrationName],
  });
};

export const useGetIntegrationDataByName = <
  T extends keyof TNormalizedIntegrationDetails,
>(
  circleId: string,
  integration: T,
) => {
  return useQuery({
    queryKey: [...integrationsQueryKeys.data(circleId), integration],
    queryFn: () => fetchIntegrationData(circleId),
    enabled: !!circleId,
    select: (data) => normalizeIntegrationDetails(data.details)[integration],
  });
};
