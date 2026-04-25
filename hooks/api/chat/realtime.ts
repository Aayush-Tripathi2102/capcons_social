import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import type { TGetNonceResponse } from "./types";

export const getNonceFn = async (): Promise<TGetNonceResponse> => {
  const { data } = await apiRequest.post<TGetNonceResponse>(
    API_ENDPOINTS.ws.nonce,
  );
  return data;
};
