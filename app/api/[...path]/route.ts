import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/config/constants";

const PROD_DOMAIN = ".capcons.com";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, await params);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, await params);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, await params);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, await params);
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ path: string[] }> },
) {
  return proxy(req, await params);
}

async function proxy(req: NextRequest, { path }: { path: string[] }) {
  const targetPath = path.join("/");
  const url = new URL(`${API_URL}/${targetPath}${req.nextUrl.search}`);
  const isProd = process.env.NODE_ENV === "production";

  console.log("Target URL:", url.toString());
  console.log("Request Method:", req.method);
  console.log("Request Headers:", Object.fromEntries(req.headers));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const headers = new Headers(req.headers);
    headers.delete("host");
    headers.delete("connection");
    // Authorization header mapping if needed, though we primarily use cookies

    const body = ["GET", "HEAD"].includes(req.method)
      ? undefined
      : await req.arrayBuffer();

    const response = await fetch(url.toString(), {
      method: req.method,
      headers,
      body,
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    const clientResponse = new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
    });

    // Copy original headers except set-cookie
    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== "set-cookie") {
        clientResponse.headers.set(key, value);
      }
    });

    // Handle Set-Cookie re-issuance (for token rotation if it happens here)
    const setCookies = response.headers.getSetCookie();
    setCookies.forEach((cookieStr) => {
      const parts = cookieStr.split(";").map((p) => p.trim());
      const [nameValue] = parts;
      const equalIndex = nameValue.indexOf("=");
      const name = nameValue.slice(0, equalIndex);
      const value = nameValue.slice(equalIndex + 1);

      const options: any = {
        httpOnly: true,
        secure: isProd,
        path: "/",
        sameSite: isProd ? "none" : "lax",
      };

      if (isProd) {
        options.domain = PROD_DOMAIN;
      }

      clientResponse.cookies.set(name, value, options);
    });

    return clientResponse;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      return NextResponse.json({ error: "Gateway Timeout" }, { status: 504 });
    }
    return NextResponse.json(
      { error: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
