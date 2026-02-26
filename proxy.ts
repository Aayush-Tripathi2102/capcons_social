import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAMES, APP_ROUTES, AUTH_MESSAGES } from "@/config/constants";

/**
 * Next.js 16 Proxy Function
 * This handles optimistic route guarding and silent server-side session restoration.
 */
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAuthRoute =
    pathname.startsWith(APP_ROUTES.LOGIN) ||
    pathname.startsWith(APP_ROUTES.SIGNUP);
  const isApiRoute = pathname.startsWith("/api");
  const isPublicRoute =
    pathname.startsWith("/public") || pathname === APP_ROUTES.MARKETING;
  const isStaticRoute = pathname.startsWith("/_next") || pathname.includes(".");

  const hasAccessToken = req.cookies.has(COOKIE_NAMES.ACCESS_TOKEN);
  const hasRefreshToken = req.cookies.has(COOKIE_NAMES.REFRESH_TOKEN);

  // 1. Allow API and Static routes to pass through
  if (isApiRoute || isStaticRoute) {
    return NextResponse.next();
  }

  // 1.5 Transparent Server-Side Refresh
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

  // 2. Redirect logged-in users away from auth pages
  if (hasAccessToken && isAuthRoute) {
    return NextResponse.redirect(new URL(APP_ROUTES.HOME, req.url));
  }

  // 3. Redirect unauthenticated users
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
