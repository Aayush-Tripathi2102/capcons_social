import { NextResponse } from "next/server";
import { COOKIE_NAMES } from "./constants";

import { DOMAIN_CONFIG } from "./constants";

/**
 * Extracts raw tokens handles both 'name=value' and raw JWT formats
 */
export const getRawToken = (token: string | undefined): string => {
  if (!token) return "";
  // JWTs start with 'ey' and don't contain '=' (except for padding)
  if (token.includes("=") && !token.startsWith("ey")) {
    return token.split("=").slice(1).join("=");
  }
  return token;
};

/**
 * Centralized cookie setting logic for Auth tokens
 */
export const setAuthCookie = (
  response: NextResponse,
  name: string,
  value: string,
) => {
  const isProd = process.env.NODE_ENV === "production";
  const isVercel = process.env.VERCEL === "1";

  // Only set the .capcons.com domain if we are on a production-like environment
  // and NOT on localhost or a Vercel preview URL.
  // By default, leaving domain as 'undefined' is the safest for both localhost and Vercel previews.
  const isDedicatedDomain =
    isProd && isVercel && !process.env.NEXT_PUBLIC_IS_PREVIEW;
  const domain = isDedicatedDomain ? DOMAIN_CONFIG.PROD : undefined;

  const secure = isProd;
  const sameSite = isProd ? "none" : "lax";

  console.log(
    `[Auth] Setting cookie: ${name} (domain: ${domain}, secure: ${secure}, env: ${process.env.NODE_ENV})`,
  );

  response.cookies.set(name, value, {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    domain,
    maxAge: name === COOKIE_NAMES.REFRESH_TOKEN ? 7 * 24 * 60 * 60 : 15 * 60,
  });
};

/**
 * Extracts tokens from response headers and body, then sets cookies
 */
export const handleAuthResponse = (
  clientResponse: NextResponse,
  backendResponse: Response,
  data: any,
) => {
  // 1. Extract from Set-Cookie headers
  const setCookies = backendResponse.headers.getSetCookie();
  if (setCookies.length > 0) {
    setCookies.forEach((cookieStr) => {
      const parts = cookieStr.split(";").map((p) => p.trim());
      const [nameValue] = parts;
      const equalIndex = nameValue.indexOf("=");
      const name = nameValue.slice(0, equalIndex);
      const value = nameValue.slice(equalIndex + 1);

      if (
        name === COOKIE_NAMES.ACCESS_TOKEN ||
        name === COOKIE_NAMES.REFRESH_TOKEN
      ) {
        setAuthCookie(clientResponse, name, value);
      }
    });
  }

  // 2. Extract from response body (Dev/Stage fallback)
  const accessToken = getRawToken(data?.access_token);
  const refreshToken = getRawToken(data?.refresh_token || data?.refresh);

  if (accessToken)
    setAuthCookie(clientResponse, COOKIE_NAMES.ACCESS_TOKEN, accessToken);
  if (refreshToken)
    setAuthCookie(clientResponse, COOKIE_NAMES.REFRESH_TOKEN, refreshToken);
};
