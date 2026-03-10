/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/config/constants";
import { handleAuthResponse } from "@/config/auth-utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": req.headers.get("Content-Type") || "application/json",
      },
      body: body,
      credentials: "include",
      cache: "no-store",
    });

    const result = await response.json();
    if (!response.ok) {
      return NextResponse.json(result, { status: response.status });
    }

    const { data } = result;
    const clientResponse = NextResponse.json({
      success: true,
      user_id: data.user_id,
      role: data.role,
      is_verified: data.is_verified,
      two_fa_required: data.two_fa_required,
      request_id: data.request_id,
    });

    handleAuthResponse(clientResponse, response, data);

    return clientResponse;
  } catch (error: any) {
    console.error("Login Route Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
