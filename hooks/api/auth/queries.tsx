/* eslint-disable @typescript-eslint/no-explicit-any */
// hooks/api/auth/queries.tsx
"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import {
  API_ENDPOINTS,
  APP_ROUTES,
  CAPCONS_CIRCLE_ID,
  LocalStorageKey,
} from "@/config/constants";
import { localStorageService } from "@/lib/localStorage";
import { fetchUserCircleIds } from "../circles/queries";
import { useQueryState } from "nuqs";
import {
  TForgetPasswordDTO,
  TForgetPasswordResponse,
  TLoginDTO,
  TLoginResponse,
  TRegisterDTO,
  TRegisterResponse,
  TResendOtpDTO,
  TResendOtpResponse,
  TResetPasswordDTO,
  TResetPasswordResponse,
  TVerifyDTO,
  TVerifyResponse,
} from "./types";
import type { TApiBaseResponse } from "../shared/types";
import { createNotification } from "@/components/notifications/notifications";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { profileQueryKeys } from "../profile";

/* -------------------------------------------------------------------------- */
/*                           Mutation Functions                               */
/* -------------------------------------------------------------------------- */

export const loginFn = async (payload: TLoginDTO): Promise<TLoginResponse> => {
  const formData = new FormData();
  formData.append("credential", payload.credential);
  formData.append("password", payload.password);
  if (payload.country_code) {
    formData.append("country_code", payload.country_code);
  }

  const { data, headers } = await apiRequest.post<TLoginResponse>(
    API_ENDPOINTS.auth.login,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return data;
};

export const registerFn = async (
  payload: TRegisterDTO,
): Promise<TRegisterResponse> => {
  const formData = new FormData();
  formData.append("circle_id", payload.circle_id);
  formData.append("credential", payload.credential);
  formData.append("password", payload.password);
  if (payload.name) formData.append("name", payload.name);
  if (payload.country_code)
    formData.append("country_code", payload.country_code);

  const { data } = await apiRequest.post<TRegisterResponse>(
    API_ENDPOINTS.auth.register,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return data;
};

export const resendOtpFn = async (
  payload: TResendOtpDTO,
): Promise<TResendOtpResponse> => {
  const formData = new FormData();
  formData.append("request_id", payload.request_id);
  formData.append("circle_id", payload.circle_id);

  const { data } = await apiRequest.post<TResendOtpResponse>(
    API_ENDPOINTS.auth.resendOtp,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return data;
};

export const verifyFn = async (
  payload: TVerifyDTO,
): Promise<TVerifyResponse> => {
  const formData = new FormData();
  formData.append("credential", payload.credential);
  formData.append("code", payload.code);
  formData.append("request_id", payload.request_id);
  formData.append("method", payload.method);
  formData.append("password_reset", payload.password_reset ? "yes" : "no");

  const { data } = await apiRequest.post<TVerifyResponse>(
    API_ENDPOINTS.auth.verify,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return data;
};

export const forgetPasswordFn = async (
  payload: TForgetPasswordDTO,
): Promise<TForgetPasswordResponse> => {
  const formData = new FormData();
  formData.append("credential", payload.credential);
  if (payload.country_code) {
    formData.append("country_code", payload.country_code);
  }

  const { data } = await apiRequest.post<TForgetPasswordResponse>(
    API_ENDPOINTS.auth.forgetPassword,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );
  return data;
};

export const resetPasswordFn = async (
  payload: TResetPasswordDTO,
): Promise<TResetPasswordResponse> => {
  const { data } = await apiRequest.post<TResetPasswordResponse>(
    API_ENDPOINTS.auth.resetPassword,
    payload,
  );
  return data;
};

export const logoutFn = async (): Promise<TApiBaseResponse> => {
  const { data } = await apiRequest.post<TApiBaseResponse>("/auth/logout");
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useLogin = () => {
  const queryClient = useQueryClient();
  const { setTheme } = useTheme();
  return useMutation({
    mutationFn: loginFn,
    onSuccess: (data: TLoginResponse) => {
      localStorageService.setActiveUserId(data.user_id ?? "");
      localStorageService.setActiveWorkspaceId("674e9cf6477a49f180248d72");
      localStorageService.setActiveCircleSlug("capcons");
      localStorageService.setActiveUserIsVerified(
        data.is_verified ? "true" : "false",
      );
      setTheme("dark");
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.getSelf(data.user_id ?? ""),
      });
    },
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: registerFn,
  });
};

export const useVerify = () => {
  const logoutAsync = useLogout().mutateAsync;
  const router = useRouter();
  const [request_id] = useQueryState("request_id");
  const [password_reset] = useQueryState("password_reset");
  const [credential] = useQueryState("credential");
  const [method] = useQueryState("method");
  return useMutation({
    mutationFn: (payload: Pick<TVerifyDTO, "code">) =>
      verifyFn({
        ...payload,
        request_id: request_id || "",
        password_reset: password_reset as "yes" | "no",
        credential: credential || "",
        method: method || "",
      }),
    onSuccess: (data: TVerifyResponse) => {
      if (data.is_new_user || password_reset === "no") {
        createNotification({
          type: "success",
          title: "User verified successfully!",
        });
        router.push(`${APP_ROUTES.USERNAME}`);
      } else {
        createNotification({
          type: "success",
          title: "User verified successfully!",
        });
        router.push(`${APP_ROUTES.RESET_PASSWORD}?credential=${credential}`);
      }
    },
    onError: async (error: any) => {
      if (
        error?.response?.status === 404 &&
        error?.response?.data?.message === "request data for ID not found"
      ) {
        createNotification({
          type: "warning",
          title: "Session expired",
          text: "Your session has expired or is invalid.",
        });
        await new Promise((resolve) => setTimeout(resolve, 2000));
        createNotification({
          type: "info",
          title: "Redirecting...",
          text: "Redirecting to login page.",
        });
        try {
          await logoutAsync();
        } catch (e) {
          // Ignore logout errors
        }
        router.push(APP_ROUTES.LOGIN);
      } else {
        createNotification({
          type: "error",
          title: "Failed to verify OTP",
          text: error?.response?.data?.message || "Something went wrong.",
        });
      }
    },
  });
};

export const useResendOtp = () => {
  const logoutAsync = useLogout().mutateAsync;
  const [request_id] = useQueryState("request_id");
  const router = useRouter();
  return useMutation({
    mutationFn: () =>
      resendOtpFn({
        request_id: request_id || "",
        circle_id: CAPCONS_CIRCLE_ID,
      }),
    meta: {
      disableGlobalErrorToast: true,
    },
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "OTP resent successfully!",
      });
    },
    onError: async (error: any) => {
      if (
        error?.response?.status === 404 &&
        error?.response?.data?.message === "request data for ID not found"
      ) {
        createNotification({
          type: "warning",
          title: "Session expired",
          text: "Your session has expired or is invalid.",
        });
        await new Promise((resolve) => setTimeout(resolve, 2000));
        createNotification({
          type: "info",
          title: "Redirecting...",
          text: "Redirecting to login page.",
        });
        try {
          await logoutAsync();
        } catch (e) {
          // Ignore logout errors
        }
        router.push(APP_ROUTES.LOGIN);
      } else {
        createNotification({
          type: "error",
          title: "Failed to resend OTP",
          text: error?.response?.data?.message || "Something went wrong.",
        });
      }
    },
  });
};

export const useForgetPassword = () => {
  return useMutation({
    mutationFn: forgetPasswordFn,
  });
};

export const useResetPassword = () => {
  const router = useRouter();
  const [credential] = useQueryState("credential");

  return useMutation({
    mutationFn: (payload: Omit<TResetPasswordDTO, "credential">) =>
      resetPasswordFn({
        ...payload,
        credential: credential || "",
      }),
    onSuccess: () => {
      createNotification({
        type: "success",
        title: "Password reset successfully!",
        text: "You can now log in with your new password.",
      });
      localStorageService.clearData();
      router.push(APP_ROUTES.LOGIN);
    },
    onError: (error: any) => {
      createNotification({
        type: "error",
        title: "Failed to reset password",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong. Please try again.",
      });
      router.push(APP_ROUTES.LOGIN);
    },
  });
};

export const useLogout = () => {
  const router = useRouter();
  const { setTheme } = useTheme();

  return useMutation({
    mutationFn: logoutFn,
    onSuccess: () => {
      localStorageService.clearData();
      setTheme("dark");
      router.replace(APP_ROUTES.LOGIN);
    },
  });
};
