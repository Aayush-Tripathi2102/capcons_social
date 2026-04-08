/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_URL, COOKIE_NAMES } from "@/config/constants";

export async function POST(req: NextRequest) {
  try {
    const isProd = process.env.NODE_ENV === "production";

    // Call backend logout (optional but recommended)
    await fetch(`${API_URL}/auth/logout`, {
      method: "POST",
      headers: {
        Cookie: req.headers.get("cookie") || "",
      },
      credentials: "include",
    });

    const res = NextResponse.json({ success: true });

    const cookieNames = [
      COOKIE_NAMES.ACCESS_TOKEN,
      COOKIE_NAMES.REFRESH_TOKEN,
      COOKIE_NAMES.SESSION,
    ];

    // 🔥 IMPORTANT: different config for local vs prod
    const baseOptions: any = {
      path: "/",
      maxAge: 0,
    };

    if (isProd) {
      baseOptions.sameSite = "none";
      baseOptions.secure = true;
      baseOptions.domain = ".capcons.com";
    } else {
      // ✅ LOCALHOST FIX
      baseOptions.sameSite = "lax";
      baseOptions.secure = false;
      // ❗ DO NOT set domain on localhost
    }

    cookieNames.forEach((name) => {
      res.cookies.set(name, "", baseOptions);
    });

    return res;
  } catch (error) {
    return NextResponse.json({ success: true });
  }
}
