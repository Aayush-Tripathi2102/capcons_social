import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileUrl = searchParams.get("url");
  const fileName = searchParams.get("name") || "download";

  if (!fileUrl) {
    return NextResponse.json({ error: "URL parameter is required" }, { status: 400 });
  }

  try {
    const response = await fetch(fileUrl);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.statusText}`);
    }

    const blob = await response.blob();
    const headers = new Headers();

    let finalName = fileName;
    
    // Check if filename has an extension
    if (!finalName.includes('.')) {
      try {
        const urlObj = new URL(fileUrl);
        const match = urlObj.pathname.match(/\.([a-zA-Z0-9]+)$/);
        const contentType = response.headers.get("content-type");
        
        if (match) {
          finalName += `.${match[1]}`;
        } else if (contentType) {
          // guess common types if URL has no extension
          if (contentType.includes("audio/mpeg")) finalName += ".mp3";
          else if (contentType.includes("audio/wav")) finalName += ".wav";
          else if (contentType.includes("audio/ogg") || contentType.includes("audio/aac")) finalName += ".m4a";
          else if (contentType.includes("video/mp4")) finalName += ".mp4";
          else if (contentType.includes("image/jpeg")) finalName += ".jpg";
          else if (contentType.includes("image/png")) finalName += ".png";
          else if (contentType.includes("image/gif")) finalName += ".gif";
          else if (contentType.includes("application/pdf")) finalName += ".pdf";
        }
      } catch {
        // Ignore URL parsing errors
      }
    }

    // Force download with the provided filename, strip invalid characters
    const safeName = finalName.replace(/["\\]/g, '');
    headers.set("Content-Disposition", `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(finalName)}`);
    headers.set("Content-Type", response.headers.get("Content-Type") || "application/octet-stream");

    return new NextResponse(blob, {
      status: 200,
      headers,
    });
  } catch (error) {
    console.error("Proxy download failed:", error);
    const errorMessage = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
