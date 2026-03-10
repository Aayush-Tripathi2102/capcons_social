/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-require-imports */
import { NextRequest, NextResponse } from "next/server";

const metascraper = require("metascraper")([
  require("metascraper-audio")(),
  require("metascraper-author")(),
  require("metascraper-date")(),
  require("metascraper-description")(),
  require("metascraper-image")(),
  require("metascraper-logo")(),
  require("metascraper-logo-favicon")(),
  require("metascraper-publisher")(),
  require("metascraper-title")(),
  require("metascraper-url")(),
  require("metascraper-video")(),
  require("metascraper-youtube")(),
  require("metascraper-spotify")(),
  require("metascraper-soundcloud")(),
  require("metascraper-instagram")(),
  require("metascraper-x")(),
  require("metascraper-tiktok")(),
  require("metascraper-telegram")(),
]);

function isBlockedUrl(url: string): boolean {
  try {
    const { hostname } = new URL(url);
    const blocked = [
      "localhost",
      "127.0.0.1",
      "0.0.0.0",
      "::1",
      "169.254.169.254",
      "metadata.google.internal",
    ];
    if (blocked.includes(hostname)) return true;
    if (/^10\./.test(hostname)) return true;
    if (/^172\.(1[6-9]|2\d|3[01])\./.test(hostname)) return true;
    if (/^192\.168\./.test(hostname)) return true;
    return false;
  } catch {
    return true;
  }
}

function googleFavicon(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

async function safeFetch(url: string, timeoutMs: number = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });
    clearTimeout(t);
    return res;
  } catch {
    clearTimeout(t);
    return null;
  }
}

export async function GET(req: NextRequest) {
  setupCors(req);

  let rawUrl = new URL(req.url).searchParams.get("url");
  if (!rawUrl)
    return NextResponse.json({ error: "Missing url" }, { status: 400 });

  if (!rawUrl.startsWith("http")) rawUrl = `https://${rawUrl}`;

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (isBlockedUrl(rawUrl))
    return NextResponse.json({ error: "Blocked" }, { status: 403 });

  const { hostname, origin, pathname } = parsedUrl;
  const cache = "public, max-age=3600, s-maxage=3600";
  const shortCache = "public, max-age=300, s-maxage=300";

  // Dedicated Handler for Twitter / X
  if (
    hostname === "twitter.com" ||
    hostname === "x.com" ||
    hostname === "www.twitter.com" ||
    hostname === "www.x.com"
  ) {
    // Attempt to extract the username and tweet ID: /username/status/123456789
    const match = pathname.match(/\/(.+)\/status\/(\d+)/);
    if (match) {
      const username = match[1];
      const tweetId = match[2];
      try {
        const vxRes = await fetch(
          `https://api.fxtwitter.com/${username}/status/${tweetId}`,
        );
        if (vxRes.ok) {
          const vxData = await vxRes.json();
          if (vxData.code === 200 && vxData.tweet) {
            const tweet = vxData.tweet;
            return NextResponse.json(
              {
                url: rawUrl,
                title: tweet.author?.name
                  ? `${tweet.author.name} (@${tweet.author.screen_name})`
                  : "X (formerly Twitter)",
                description: tweet.text,
                image:
                  tweet.media?.photos?.[0]?.url ||
                  tweet.media?.video?.thumbnail_url ||
                  null,
                siteName: "X",
                favicon: googleFavicon("x.com"),
                authorName: tweet.author?.name,
                date: tweet.created_at,
                cardKind: "twitter",
                _blocked: false,
              },
              { headers: { "Cache-Control": cache } },
            );
          }
        }
      } catch (err) {
        console.error("Vxtwitter fetch failed", err);
      }
    }
  }

  // Dedicated Handler for YouTube via oEmbed
  if (hostname.includes("youtube.com") || hostname.includes("youtu.be")) {
    try {
      const oembedRes = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`,
      );
      if (oembedRes.ok) {
        const oembedData = await oembedRes.json();
        return NextResponse.json(
          {
            url: rawUrl,
            title: oembedData.title,
            description: null, // oEmbed doesn't return description, but we have title and image
            image:
              oembedData.thumbnail_url?.replace("hqdefault", "maxresdefault") ||
              oembedData.thumbnail_url,
            siteName: "YouTube",
            favicon: googleFavicon("youtube.com"),
            authorName: oembedData.author_name,
            cardKind: "youtube",
            _blocked: false,
          },
          { headers: { "Cache-Control": cache } },
        );
      }
    } catch (err) {
      console.error("YouTube oEmbed fetch failed", err);
    }
  }

  // Handle redirects and resolve the final URL before fetching full content
  const res = await safeFetch(rawUrl);

  // If redirected, follow the chain to get the final metadata
  if (res && res.redirected) {
    rawUrl = res.url;
    parsedUrl = new URL(rawUrl);
  }

  if (!res) {
    return NextResponse.json(
      {
        url: rawUrl,
        title: hostname.replace(/^www\./, ""),
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind: "summary",
        _blocked: true,
      },
      { headers: { "Cache-Control": shortCache } },
    );
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.startsWith("image/")) {
    return NextResponse.json(
      {
        cardKind: "direct_media",
        mediaType: "image",
        url: rawUrl,
        image: rawUrl,
      },
      { headers: { "Cache-Control": cache } },
    );
  }
  if (contentType.startsWith("video/")) {
    return NextResponse.json(
      {
        cardKind: "direct_media",
        mediaType: "video",
        url: rawUrl,
        videoUrl: rawUrl,
      },
      { headers: { "Cache-Control": cache } },
    );
  }
  if (contentType.startsWith("audio/")) {
    return NextResponse.json(
      {
        cardKind: "direct_media",
        mediaType: "audio",
        url: rawUrl,
        audioUrl: rawUrl,
      },
      { headers: { "Cache-Control": cache } },
    );
  }
  if (contentType === "application/pdf") {
    return NextResponse.json(
      {
        url: rawUrl,
        title: pathname.split("/").pop() || "PDF Document",
        description: "PDF Document",
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind: "article",
        _blocked: false,
      },
      { headers: { "Cache-Control": cache } },
    );
  }
  if (
    contentType.includes("application/msword") ||
    contentType.includes("application/vnd.openxmlformats-officedocument")
  ) {
    return NextResponse.json(
      {
        url: rawUrl,
        title: pathname.split("/").pop() || "Document",
        description: "Office Document",
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind: "article",
        _blocked: false,
      },
      { headers: { "Cache-Control": cache } },
    );
  }

  let html = "";
  try {
    html = await res.text();
  } catch (err) {
    console.error("Failed to read html text:", err);
    return NextResponse.json(
      {
        url: rawUrl,
        title: hostname.replace(/^www\./, ""),
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind: "summary",
        _blocked: true,
      },
      { headers: { "Cache-Control": shortCache } },
    );
  }

  let metadata: any = {};
  try {
    metadata = await metascraper({ html, url: res.url || rawUrl });
  } catch (err) {
    console.error("Metascraper parsing failed:", err);
  }

  // Domains where metascraper often finds incidental media (hero video, podcast audio etc.)
  // and should never be elevated to "video" or "music" card.
  const alwaysArticle = [
    // Encyclopedia / reference
    "wikipedia.org",
    "wikimedia.org",
    "wikidata.org",
    "developer.mozilla.org",
    "developer.chrome.com",
    // Productivity / workspace
    "notion.so",
    "notion.site",
    "linkedin.com",
    "figma.com",
    "miro.com",
    "trello.com",
    // Dev / code
    "stackoverflow.com",
    "stackexchange.com",
    "npmjs.com",
    "medium.com",
    // Blocked / news that embed videos
    "producthunt.com",
    "nytimes.com",
    "wsj.com",
    "reuters.com",
    "theguardian.com",
    "washingtonpost.com",
    "forbes.com",
    "businessinsider.com",
    "nbcnews.com",
    "cnn.com",
    // Shopping / review
    "etsy.com",
    "yelp.com",
    "tripadvisor.com",
    // Social (avoid misclassifying as video due to OG video tags)
    "bsky.app",
    "threads.net",
    // Research
    "paperswithcode.com",
    // Learning
    "udemy.com",
    "coursera.org",
    "edx.org",
    // Music that shouldn't turn into video
    "music.apple.com",
  ];
  const isAlwaysArticle = alwaysArticle.some((d) => hostname.includes(d));

  let cardKind = "summary";
  if (hostname.includes("youtube.com") || hostname.includes("youtu.be"))
    cardKind = "youtube";
  else if (hostname.includes("twitter.com") || hostname.includes("x.com"))
    cardKind = "twitter";
  else if (
    hostname.includes("spotify.com") ||
    hostname.includes("soundcloud.com")
  )
    cardKind = "music";
  else if (hostname.includes("peerlist.io")) cardKind = "peerlist";
  else if (hostname.includes("discord.com") || hostname.includes("discord.gg"))
    cardKind = "discord";
  else if (hostname.includes("slack.com")) cardKind = "slack";
  else if (hostname.includes("instagram.com")) cardKind = "instagram";
  else if (hostname.includes("tiktok.com")) cardKind = "video";
  else if (
    hostname.includes("apps.apple.com") ||
    hostname.includes("play.google.com")
  )
    cardKind = "app";
  // Only elevate to video/music if we're not on a domain that never produces those
  else if (!isAlwaysArticle && metadata.video) cardKind = "video";
  else if (!isAlwaysArticle && metadata.audio) cardKind = "music";
  // Article: needs title + (image OR description)
  else if (metadata.title && (metadata.image || metadata.description)) {
    cardKind = "article";
  }

  const isBot = !!(
    metadata.title?.toLowerCase().includes("just a moment") ||
    metadata.title?.toLowerCase().includes("cloudflare") ||
    metadata.title?.toLowerCase().includes("please wait") ||
    metadata.title?.toLowerCase().includes("attention required") ||
    metadata.title?.toLowerCase().includes("captcha")
  );

  if (isBot && !metadata.image) {
    return NextResponse.json(
      {
        url: rawUrl,
        title: hostname.replace(/^www\./, ""),
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind,
        _blocked: true,
      },
      { headers: { "Cache-Control": shortCache } },
    );
  }

  return NextResponse.json(
    {
      url: metadata.url || rawUrl,
      title: metadata.title,
      description: metadata.description,
      image: metadata.image,
      siteName: metadata.publisher || hostname.replace(/^www\./, ""),
      favicon: metadata.logo || googleFavicon(hostname),
      authorName: metadata.author,
      date: metadata.date,
      videoUrl: metadata.video,
      audioUrl: metadata.audio,
      cardKind,
      _blocked: false,
    },
    { headers: { "Cache-Control": cache } },
  );
}

function setupCors(req: NextRequest) {}
