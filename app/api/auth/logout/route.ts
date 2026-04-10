/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_ENDPOINTS, API_URL, COOKIE_NAMES } from "@/config/constants";

export async function POST(req: NextRequest) {
  try {
    const isProd = process.env.NODE_ENV === "production";

    await fetch(`${API_URL}${API_ENDPOINTS.auth.logout}`, {
      method: "POST",
      credentials: "include",
    });

    const res = NextResponse.json({ success: true });

    const cookieNames = [
      COOKIE_NAMES.ACCESS_TOKEN,
      COOKIE_NAMES.REFRESH_TOKEN,
      COOKIE_NAMES.SESSION,
      "temp-auth-same",
    ];

    cookieNames.forEach((name) => {
      res.cookies.delete(name);
      res.cookies.set(name, "", {
        path: "/",
        maxAge: 0,

        httpOnly: true,
        sameSite: isProd ? "none" : "lax",
        secure: isProd,

        ...(isProd && { domain: ".capcons.com" }),
      });
    });

    return res;
  } catch (error) {
    return NextResponse.json({ success: false, error });
  }
}
