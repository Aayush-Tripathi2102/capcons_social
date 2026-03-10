/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_URL, COOKIE_NAMES } from "@/config/constants";
import { handleAuthResponse } from "@/config/auth-utils";

export async function GET(req: NextRequest) {
  try {
    const refreshToken = req.cookies.get(COOKIE_NAMES.REFRESH_TOKEN)?.value;

    if (!refreshToken) {
      return NextResponse.json({ error: "no_refresh_token" }, { status: 401 });
    }

    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Cookie: `${COOKIE_NAMES.REFRESH_TOKEN}=${refreshToken}`,
      },
    });

    if (response.status === 401 || response.status === 403) {
      const clientResponse = NextResponse.json(
        { error: "refresh_expired" },
        { status: 401 },
      );
      clientResponse.cookies.delete(COOKIE_NAMES.ACCESS_TOKEN);
      clientResponse.cookies.delete(COOKIE_NAMES.REFRESH_TOKEN);
      return clientResponse;
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: "refresh_failed" },
        { status: response.status },
      );
    }

    const { data } = await response.json();
    const clientResponse = NextResponse.json({ success: true });

    handleAuthResponse(clientResponse, response, data);

    return clientResponse;
  } catch (error: any) {
    console.error("Refresh Route Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
