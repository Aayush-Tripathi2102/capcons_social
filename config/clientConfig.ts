import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";
import { asyncQueue } from "@tanstack/pacer";
import { LocalStorageKey, APP_ROUTES } from "./constants";

/**
 * asyncQueue returns a bound `addItem` function.
 * The first argument is the processor fn — the item IS the task to run.
 * concurrency: 1 ensures only one refresh fires at a time (no race conditions).
 * The queue auto-starts per the asyncQueue contract.
 */
const enqueueRefresh = asyncQueue<() => Promise<void>>(
  async (task) => {
    await task();
  },
  { concurrency: 1 },
);

export const apiRequest = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

apiRequest.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const circleId =
      typeof window !== "undefined"
        ? localStorage.getItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE)
        : null;
    if (circleId) {
      config.headers["x-circle-id"] = circleId;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

function getMessageFromResponseData(data: unknown): string | undefined {
  if (data == null) return undefined;
  if (typeof data === "string") return data;
  if (typeof data !== "object") return undefined;
  const d = data as Record<string, unknown>;
  if (typeof d.message === "string") return d.message;
  if (typeof d.error === "string") return d.error;
  if (Array.isArray(d.errors) && d.errors.length > 0) {
    const first = d.errors[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "message" in first) {
      const m = (first as { message?: unknown }).message;
      if (typeof m === "string") return m;
    }
  }
  return undefined;
}

function normalizeError(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const data = error.response?.data;
    const fromBody =
      getMessageFromResponseData(data) ||
      (typeof (data as { detail?: unknown })?.detail === "string"
        ? ((data as { detail: string }).detail as string)
        : undefined);
    return {
      type: "AXIOS_ERROR",
      message:
        fromBody ||
        (typeof data === "object" &&
        data &&
        "message" in data &&
        typeof (data as { message: unknown }).message === "string"
          ? (data as { message: string }).message
          : undefined) ||
        error.message ||
        "Request failed",
      status,
      data,
    };
  }

  return {
    type: "UNKNOWN_ERROR",
    message: "Something unexpected happened",
  };
}

apiRequest.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = (error.config ??
      {}) as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    const status = error.response?.status;
    const method = (originalRequest?.method ?? "get").toUpperCase();
    const url = originalRequest?.url ?? "";

    // =========================
    // 🌐 Network Error
    // =========================
    if (!error.response) {
      return Promise.reject({
        type: "NETWORK_ERROR",
        message: "Network error. Please check your connection.",
      });
    }

    // =========================
    // 🔐 401 - Refresh Token Flow
    // =========================
    if (status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await new Promise<void>((resolve, reject) => {
          enqueueRefresh(async () => {
            try {
              await axios.get("/api/auth/refresh", { withCredentials: true });
              resolve();
            } catch (err) {
              reject(err);
            }
          });
        });

        return apiRequest(originalRequest);
      } catch (refreshError) {
        if (typeof window !== "undefined") {
          localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE);
          localStorage.removeItem(LocalStorageKey.CURRENT_ACTIVE_CIRCLE_USERID);
          window.location.href = APP_ROUTES.LOGIN;
        }
        return Promise.reject(normalizeError(refreshError));
      }
    }

    // =========================
    // 🚫 403 Forbidden
    // =========================
    if (status === 403) {
      return Promise.reject({
        type: "FORBIDDEN",
        message: "You don’t have permission to perform this action.",
      });
    }

    // =========================
    // 🔍 404 Not Found
    // =========================
    if (status === 404) {
      return Promise.reject({
        type: "NOT_FOUND",
        message: "Resource not found.",
      });
    }

    // =========================
    // 400–499 client / validation (and unhandled 4xx)
    // =========================
    if (status && status >= 400 && status < 500) {
      const message =
        getMessageFromResponseData(error.response.data) ||
        "Request could not be completed.";
      if (process.env.NODE_ENV === "development") {
        console.warn(`[api] ${status} ${method} ${url}`, message);
      }
      return Promise.reject({
        type: "CLIENT_ERROR",
        status,
        message,
        data: error.response.data,
      });
    }

    // =========================
    // 500+ server errors
    // =========================
    if (status && status >= 500) {
      const message =
        getMessageFromResponseData(error.response.data) ||
        "Something went wrong on the server.";
      if (process.env.NODE_ENV === "development") {
        console.warn(`[api] ${status} ${method} ${url}`, message);
      }
      return Promise.reject({
        type: "SERVER_ERROR",
        status,
        message,
        data: error.response.data,
      });
    }

    // =========================
    // ⚠️ Fallback
    // =========================
    return Promise.reject(normalizeError(error));
  },
);
