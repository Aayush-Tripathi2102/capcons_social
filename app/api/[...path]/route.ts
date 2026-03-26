/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/config/constants";
import {
  formatUploadLimit,
  getUploadLimitForFile,
  resolveMimeType,
} from "@/lib/upload/limits";

const PROD_DOMAIN = ".capcons.com";
const UPLOAD_PROXY_PATHS = new Set([
  "utils/upload/awsMulti",
  "utils/upload/awsMultiPath",
]);

type ProxyRequestBody =
  | {
      body: BodyInit | undefined;
      headers: Headers;
      response?: never;
    }
  | {
      body?: never;
      headers?: never;
      response: NextResponse;
    };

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

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30000);

  try {
    const headers = new Headers(req.headers);
    headers.delete("host");
    headers.delete("connection");

    const requestBody = await getProxyRequestBody(req, targetPath, headers);
    if ("response" in requestBody) {
      return requestBody.response;
    }

    const response = await fetch(url.toString(), {
      method: req.method,
      headers: requestBody.headers,
      body: requestBody.body,
      signal: controller.signal,
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    const clientResponse = new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
    });

    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== "set-cookie") {
        clientResponse.headers.set(key, value);
      }
    });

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

async function getProxyRequestBody(
  req: NextRequest,
  targetPath: string,
  headers: Headers,
): Promise<ProxyRequestBody> {
  if (["GET", "HEAD"].includes(req.method)) {
    return { body: undefined, headers };
  }

  const contentType = req.headers.get("content-type") || "";
  const isMultipartRequest = contentType
    .toLowerCase()
    .startsWith("multipart/form-data");

  if (!isMultipartRequest || !UPLOAD_PROXY_PATHS.has(targetPath)) {
    return {
      body: await req.arrayBuffer(),
      headers,
    };
  }

  const formData = await req.formData();
  const forwardedFormData = new FormData();

  for (const [key, value] of formData.entries()) {
    if (value instanceof File) {
      const resolvedMimeType = resolveMimeType({
        mimeType: value.type,
        fileName: value.name,
      });
      const maxSizeBytes = getUploadLimitForFile({
        mimeType: value.type,
        fileName: value.name,
      });

      if (value.size > maxSizeBytes) {
        return {
          response: NextResponse.json(
            {
              error: `File "${value.name}" exceeds the ${formatUploadLimit(maxSizeBytes)} limit for ${resolvedMimeType || "this file type"}.`,
            },
            { status: 413 },
          ),
        };
      }
    }

    forwardedFormData.append(key, value);
  }

  headers.delete("content-type");
  headers.delete("content-length");

  return {
    body: forwardedFormData,
    headers,
  };
}

export const config = {
  api: {
    responseLimit: false,
  },
}
