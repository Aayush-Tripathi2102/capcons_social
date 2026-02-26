// config/clientConfig.ts
import axios from "axios";
import { API_URL } from "./constants";

export const apiRequest = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// Response interceptor: surface structured errors
apiRequest.interceptors.response.use(
  (res) => res,
  (error) => {
    // Throw as-is; MutationCache and QueryErrorBoundary handle display
    return Promise.reject(error);
  }
);
