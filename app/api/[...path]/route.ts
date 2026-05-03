// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { NextRequest, NextResponse } from "next/server";
// import { API_URL } from "@/config/constants";

// const PROD_DOMAIN = ".capcons.com";

// export const runtime = "nodejs";

// export async function GET(
//   req: NextRequest,
//   { params }: { params: Promise<{ path: string[] }> },
// ) {
//   return proxy(req, await params);
// }

// export async function POST(
//   req: NextRequest,
//   { params }: { params: Promise<{ path: string[] }> },
// ) {
//   return proxy(req, await params);
// }

// export async function PUT(
//   req: NextRequest,
//   { params }: { params: Promise<{ path: string[] }> },
// ) {
//   return proxy(req, await params);
// }

// export async function DELETE(
//   req: NextRequest,
//   { params }: { params: Promise<{ path: string[] }> },
// ) {
//   return proxy(req, await params);
// }

// export async function PATCH(
//   req: NextRequest,
//   { params }: { params: Promise<{ path: string[] }> },
// ) {
//   return proxy(req, await params);
// }

// async function proxy(req: NextRequest, { path }: { path: string[] }) {
//   const targetPath = path.join("/");
//   const url = new URL(`${API_URL}/${targetPath}${req.nextUrl.search}`);
//   const isProd = process.env.NODE_ENV === "production";

//   const controller = new AbortController();
//   const timeoutId = setTimeout(() => controller.abort(), 30000);

//   try {
//     const headers = new Headers(req.headers);
//     headers.delete("host");
//     headers.delete("connection");

//     const requestInit: RequestInit & { duplex?: "half" } = {
//       method: req.method,
//       headers,
//       body: ["GET", "HEAD"].includes(req.method) ? undefined : req.body,
//       signal: controller.signal,
//       cache: "no-store",
//     };

//     if (!["GET", "HEAD"].includes(req.method)) {
//       requestInit.duplex = "half";
//     }

//     const response = await fetch(url.toString(), requestInit);

//     clearTimeout(timeoutId);

//     const clientResponse = new NextResponse(response.body, {
//       status: response.status,
//       statusText: response.statusText,
//     });

//     response.headers.forEach((value, key) => {
//       if (key.toLowerCase() !== "set-cookie") {
//         clientResponse.headers.set(key, value);
//       }
//     });

//     const setCookies = response.headers.getSetCookie();
//     setCookies.forEach((cookieStr) => {
//       const parts = cookieStr.split(";").map((p) => p.trim());
//       const [nameValue] = parts;
//       const equalIndex = nameValue.indexOf("=");
//       const name = nameValue.slice(0, equalIndex);
//       const value = nameValue.slice(equalIndex + 1);

//       const options: any = {
//         httpOnly: true,
//         secure: isProd,
//         path: "/",
//         sameSite: isProd ? "none" : "lax",
//       };

//       if (isProd) {
//         options.domain = PROD_DOMAIN;
//       }

//       clientResponse.cookies.set(name, value, options);
//     });

//     return clientResponse;
//   } catch (error: any) {
//     clearTimeout(timeoutId);
//     if (error.name === "AbortError") {
//       return NextResponse.json({ error: "Gateway Timeout" }, { status: 504 });
//     }
//     return NextResponse.json(
//       { error: error.message || "Internal Server Error" },
//       { status: 500 },
//     );
//   }
// }

/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from "next/server";
import { API_URL } from "@/config/constants";

const PROD_DOMAIN = ".capcons.com";

export const runtime = "nodejs";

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
    headers.delete("content-length");
    headers.delete("transfer-encoding");
    headers.delete("accept-encoding");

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

    response.headers.forEach((value, key) => {
      if (key.toLowerCase() !== "set-cookie") {
        clientResponse.headers.set(key, value);
      }
    });

    const setCookies =
      typeof (response.headers as any).getSetCookie === "function"
        ? (response.headers as any).getSetCookie()
        : [];

    setCookies.forEach((cookieStr: string) => {
      const parts = cookieStr.split(";").map((p) => p.trim());
      const [nameValue] = parts;

      const equalIndex = nameValue.indexOf("=");

      if (equalIndex === -1) return;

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

    console.error("Proxy error:", {
      name: error?.name,
      message: error?.message,
      stack: error?.stack,
    });

    if (error?.name === "AbortError") {
      return NextResponse.json({ error: "Gateway Timeout" }, { status: 504 });
    }

    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
