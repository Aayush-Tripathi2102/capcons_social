import { NextRequest, NextResponse } from "next/server";
import { API_URL, COOKIE_NAMES } from "@/config/constants";
import { cookies } from "next/headers";

const PROD_DOMAIN = ".capcons.com";

export async function POST(req: NextRequest) {
  try {
    const isProd = process.env.NODE_ENV === "production";
    const cookieStore = await cookies();

    // Call backend logout to invalidate session if needed
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: req.headers.get("cookie") || "",
      },
    });

    const clientResponse = NextResponse.json({ success: true });

    const cookieOptions: any = {
      path: "/",
      maxAge: 0,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
    };

    if (isProd) {
      cookieOptions.domain = PROD_DOMAIN;
    }

    // Clear all auth cookies
    [
      COOKIE_NAMES.ACCESS_TOKEN,
      COOKIE_NAMES.REFRESH_TOKEN,
      COOKIE_NAMES.SESSION,
    ].forEach((name) => {
      clientResponse.cookies.set(name, "", cookieOptions);
    });

    return clientResponse;
  } catch (error: any) {
    return NextResponse.json({ success: true }); // Always return success on logout
  }
}
