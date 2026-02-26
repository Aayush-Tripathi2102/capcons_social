// hooks/api/auth/queries.tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { apiRequest } from "@/config/clientConfig";
import { API_ENDPOINTS } from "@/config/constants";
import { localStorageService } from "@/lib/localStorage";
import { fetchUserCircleIds } from "../circles/queries";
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
  if (payload.firstName) formData.append("firstName", payload.firstName);
  if (payload.lastName) formData.append("lastName", payload.lastName);
  formData.append("password", payload.password);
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

export const resetPasswordFn = async (
  payload: TResetPasswordDTO,
): Promise<TResetPasswordResponse> => {
  const { data } = await apiRequest.post<TResetPasswordResponse>(
    API_ENDPOINTS.auth.resetPassword,
    payload,
  );
  return data;
};

/* -------------------------------------------------------------------------- */
/*                             Mutation Hooks                                 */
/* -------------------------------------------------------------------------- */

export const useLogin = () => {
  return useMutation({
    mutationFn: loginFn,
  });
};

export const useRegister = () => {
  return useMutation({
    mutationFn: registerFn,
  });
};

export const useVerify = () => {
  return useMutation({
    mutationFn: verifyFn,
  });
};

export const useResetPassword = () => {
  return useMutation({
    mutationFn: resetPasswordFn,
  });
};
