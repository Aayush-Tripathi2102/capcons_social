"use client";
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

apiRequest.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        /**
         * Wrap the refresh in a Promise so we can await its completion.
         * resolve/reject live inside the task closure and fire when the
         * queued item settles — bridging the queue's fire-and-forget
         * model with the interceptor's async/await flow.
         */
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
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);
