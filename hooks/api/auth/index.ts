// hooks/api/auth/index.ts

export {
  useLogin,
  useRegister,
  useVerify,
  useResetPassword,
} from "./queries";

export type {
  TLoginDTO,
  TLoginResponse,
  TRegisterDTO,
  TRegisterResponse,
  TVerifyDTO,
  TVerifyResponse,
  TResetPasswordDTO,
  TResetPasswordResponse,
  TForgetPasswordDTO,
  TForgetPasswordResponse,
  TResendOtpDTO,
  TResendOtpResponse,
} from "./types";
