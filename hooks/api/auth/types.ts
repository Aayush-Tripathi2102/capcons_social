// hooks/api/auth/types.ts
import type { TApiBaseResponse } from "@/hooks/api/shared/types";

/* -------------------------------------------------------------------------- */
/*                               Request DTOs                                 */
/* -------------------------------------------------------------------------- */

export type TRegisterDTO = {
  circle_id: string;
  credential: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  password: string;
  country_code: string;
};

export type TLoginDTO = {
  credential: string;
  password: string;
  circle_id?: string;
  country_code?: string;
};

export type TVerifyDTO = {
  credential: string;
  code: string;
  request_id: string;
  method: string;
  password_reset: boolean;
};

export type TForgetPasswordDTO = {
  credential: string;
  country_code?: string;
};

export type TResetPasswordDTO = {
  credential: string;
  new_password: string;
  country_code?: string;
};

export type TResendOtpDTO = {
  request_id: string;
};

/* -------------------------------------------------------------------------- */
/*                               Response Types                               */
/* -------------------------------------------------------------------------- */

export type TRegisterResponse = TApiBaseResponse & {
  is_new_user: boolean;
  request_id: string;
};

export type TLoginResponse = TApiBaseResponse & {
  data: {
    role: string;
    credential: string;
    is_new_user: boolean;
    message: string;
    request_id: string;
    is_verified?: boolean;
    twoFactorRequired?: boolean;
    user_id: string;
  };
};

export type TVerifyResponse = TApiBaseResponse & {
  is_new_user: boolean;
  user_id: string;
};

export type TForgetPasswordResponse = TApiBaseResponse & {
  request_id: string;
};

export type TResetPasswordResponse = TApiBaseResponse;

export type TResendOtpResponse = TApiBaseResponse & {
  request_id: string;
};
