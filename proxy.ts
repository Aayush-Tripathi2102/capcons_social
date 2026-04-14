import { NextRequest, NextResponse } from "next/server";
import {
  COOKIE_NAMES,
  APP_ROUTES,
  AUTH_MESSAGES,
  AUTH_ROUTES,
  PUBLIC_ROUTES,
} from "@/config/constants";

/**
 * Next.js 16 Proxy Function
 * This handles optimistic route guarding and silent server-side session restoration.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));
  const isOnboardingRoute =
    pathname === APP_ROUTES.USERNAME ||
    pathname === "/register/description" ||
    pathname === "/register/interest" ||
    pathname === APP_ROUTES.GENDER;
  const isApiRoute = pathname.startsWith("/api");
  const isPublicRoute =
    pathname.startsWith("/public") ||
    PUBLIC_ROUTES.some((route) => pathname === route);
  const isStaticRoute = pathname.startsWith("/_next") || pathname.includes(".");

  const hasAccessToken = req.cookies.has(COOKIE_NAMES.ACCESS_TOKEN);
  const hasRefreshToken = req.cookies.has(COOKIE_NAMES.REFRESH_TOKEN);

  if (isApiRoute || isStaticRoute) {
    return NextResponse.next();
  }

  if (!hasAccessToken && hasRefreshToken && !isAuthRoute) {
    try {
      const refreshUrl = new URL("/api/auth/refresh", req.url);
      const refreshRes = await fetch(refreshUrl, {
        method: "GET",
        headers: { Cookie: req.headers.get("cookie") || "" },
      });

      if (refreshRes.ok) {
        const finalResponse = NextResponse.next();
        const setCookies = refreshRes.headers.getSetCookie();
        setCookies.forEach((c) =>
          finalResponse.headers.append("set-cookie", c),
        );
        return finalResponse;
      }
    } catch (e) {
      console.error(AUTH_MESSAGES.SILENT_REFRESH_FAILED, e);
    }
  }

  if (hasAccessToken && pathname === APP_ROUTES.MARKETING) {
    return NextResponse.redirect(new URL(APP_ROUTES.HOME, req.url));
  }

  if (hasAccessToken && isAuthRoute && !isOnboardingRoute) {
    return NextResponse.redirect(new URL(APP_ROUTES.HOME, req.url));
  }

  if (!hasAccessToken && !hasRefreshToken && !isAuthRoute && !isPublicRoute) {
    if (pathname === APP_ROUTES.HOME) {
      return NextResponse.redirect(new URL(APP_ROUTES.MARKETING, req.url));
    }
    const searchParams = new URLSearchParams({ callbackUrl: pathname });
    return NextResponse.redirect(
      new URL(`${APP_ROUTES.LOGIN}?${searchParams}`, req.url),
    );
  }

  return NextResponse.next();
}

export default middleware;

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
