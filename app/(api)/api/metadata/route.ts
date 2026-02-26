import { NextRequest, NextResponse } from "next/server";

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

const OEMBED_PROVIDERS = [
  {
    test: (u: string) => /youtube\.com\/(watch|shorts)|youtu\.be\//.test(u),
    endpoint: (u: string) =>
      `https://www.youtube.com/oembed?url=${encodeURIComponent(u)}&format=json`,
  },
  {
    test: (u: string) => /vimeo\.com\/\d+/.test(u),
    endpoint: (u: string) =>
      `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(u)}`,
  },
  {
    test: (u: string) => /(twitter\.com|x\.com)\/.+\/status\/\d+/.test(u),
    endpoint: (u: string) =>
      `https://publish.twitter.com/oembed?url=${encodeURIComponent(u)}&omit_script=true&hide_thread=true`,
  },
  {
    test: (u: string) =>
      /open\.spotify\.com\/(track|album|playlist|episode|show|artist)/.test(u),
    endpoint: (u: string) =>
      `https://open.spotify.com/oembed?url=${encodeURIComponent(u)}`,
  },
  {
    test: (u: string) => /soundcloud\.com\//.test(u),
    endpoint: (u: string) =>
      `https://soundcloud.com/oembed?format=json&url=${encodeURIComponent(u)}`,
  },
  {
    test: (u: string) => /tiktok\.com\/@.+\/video\//.test(u),
    endpoint: (u: string) =>
      `https://www.tiktok.com/oembed?url=${encodeURIComponent(u)}`,
  },
  {
    test: (u: string) => /dailymotion\.com\/video\//.test(u),
    endpoint: (u: string) =>
      `https://www.dailymotion.com/services/oembed?url=${encodeURIComponent(u)}&format=json`,
  },
  {
    test: (u: string) => /reddit\.com\/r\/.+\/comments\//.test(u),
    endpoint: (u: string) =>
      `https://www.reddit.com/oembed?url=${encodeURIComponent(u)}`,
  },
  {
    test: (u: string) => /codepen\.io\/.+\/pen\//.test(u),
    endpoint: (u: string) =>
      `https://codepen.io/api/oembed?url=${encodeURIComponent(u)}&format=json`,
  },
];

function resolveUrl(raw: string | undefined, base: string): string | undefined {
  if (!raw) return undefined;
  if (/^https?:\/\//.test(raw)) return raw;
  try {
    return new URL(raw, base).href;
  } catch {
    return raw;
  }
}

function extractYouTubeId(url: string): string | null {
  for (const re of [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /\/shorts\/([a-zA-Z0-9_-]{11})/,
    /\/embed\/([a-zA-Z0-9_-]{11})/,
  ]) {
    const m = url.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

function googleFavicon(domain: string) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
}

async function fetchJson<T>(url: string, timeoutMs = 5000): Promise<T | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: "application/json" },
    });
    clearTimeout(t);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    clearTimeout(t);
    return null;
  }
}

async function fetchHtml(
  url: string,
  timeoutMs = 7000,
): Promise<string | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Upgrade-Insecure-Requests": "1",
      },
      redirect: "follow",
    });
    clearTimeout(t);
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("text/html")) return null;

    const reader = res.body?.getReader();
    if (!reader) return null;
    let html = "";
    let bytes = 0;
    while (bytes < 200_000) {
      const { done, value } = await reader.read();
      if (done) break;
      html += new TextDecoder().decode(value);
      bytes += value.byteLength;
      if (html.includes("</head>")) {
        reader.cancel();
        break;
      }
    }
    return html;
  } catch {
    clearTimeout(t);
    return null;
  }
}

function parseHtml(html: string, pageUrl: string) {
  const metaMap = new Map<string, string>();
  const metaRe = /<meta\s([^>]+?)\/?>/gi;
  let tm: RegExpExecArray | null;
  while ((tm = metaRe.exec(html)) !== null) {
    const attrs = tm[1];
    const keyM = attrs.match(/(?:property|name)\s*=\s*["']([^"']+)["']/i);
    const valM = attrs.match(/content\s*=\s*["']([^"']*?)["']/i);
    if (keyM?.[1] && valM !== null) {
      const k = keyM[1].toLowerCase().trim();
      if (!metaMap.has(k) && valM[1] !== undefined)
        metaMap.set(k, valM[1].trim());
    }
  }
  const getMeta = (key: string): string | undefined =>
    metaMap.get(key.toLowerCase()) ?? undefined;

  const linkMap = new Map<string, string>();
  const linkRe = /<link\s([^>]+?)\/?>/gi;
  let lm: RegExpExecArray | null;
  while ((lm = linkRe.exec(html)) !== null) {
    const attrs = lm[1];
    const relM = attrs.match(/rel\s*=\s*["']([^"']+)["']/i);
    const hrefM = attrs.match(/href\s*=\s*["']([^"']+)["']/i);
    if (relM?.[1] && hrefM?.[1]) {
      const rel = relM[1].toLowerCase().trim();
      if (!linkMap.has(rel)) linkMap.set(rel, hrefM[1].trim());
    }
  }
  const getLinkHref = (rel: string): string | undefined => {
    const v = linkMap.get(rel.toLowerCase());
    return v ? resolveUrl(v, pageUrl) : undefined;
  };

  const rawTitle =
    getMeta("og:title") ??
    getMeta("twitter:title") ??
    html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();
  const isBot = !!(
    rawTitle?.toLowerCase().includes("just a moment") ||
    rawTitle?.toLowerCase().includes("please wait") ||
    rawTitle?.toLowerCase().includes("attention required") ||
    html.includes("cf-browser-verification") ||
    html.includes("challenge-form") ||
    html.includes("_cf_chl")
  );

  const oEmbedHref = (() => {
    for (const re of [
      /<link[^>]+type=["']application\/json\+oembed["'][^>]+href=["']([^"'<]+)["']/i,
      /<link[^>]+href=["']([^"'<]+)["'][^>]+type=["']application\/json\+oembed["']/i,
    ]) {
      const m = html.match(re);
      if (m?.[1]) return m[1];
    }
    return undefined;
  })();

  const image = resolveUrl(
    getMeta("og:image") ??
      getMeta("og:image:url") ??
      getMeta("twitter:image") ??
      getMeta("twitter:image:src"),
    pageUrl,
  );
  const videoUrl = resolveUrl(
    getMeta("og:video") ??
      getMeta("og:video:url") ??
      getMeta("og:video:secure_url"),
    pageUrl,
  );
  const ogType = getMeta("og:type") ?? "website";
  const twitterCard = getMeta("twitter:card") ?? "summary";

  type CK = "large_image" | "summary" | "article" | "video" | "music" | "app";
  let cardKind: CK = "summary";
  if (twitterCard === "summary_large_image" || twitterCard === "player")
    cardKind = "large_image";
  if (twitterCard === "app") cardKind = "app";
  if (videoUrl || ogType.startsWith("video")) cardKind = "video";
  if (ogType.startsWith("music")) cardKind = "music";
  if (ogType === "article" && cardKind === "summary") cardKind = "article";

  const { hostname, origin } = new URL(pageUrl);
  const favicon =
    getLinkHref("apple-touch-icon") ??
    getLinkHref("shortcut icon") ??
    getLinkHref("icon") ??
    `${origin}/favicon.ico`;

  const labels: { label: string; value: string }[] = [];
  for (let i = 1; i <= 4; i++) {
    const l = getMeta(`twitter:label${i}`),
      v = getMeta(`twitter:data${i}`);
    if (l && v) labels.push({ label: l, value: v });
  }

  return {
    isBot,
    oEmbedHref,
    meta: {
      url: getMeta("og:url") ?? pageUrl,
      title: isBot ? undefined : rawTitle,
      description:
        getMeta("og:description") ??
        getMeta("twitter:description") ??
        getMeta("description"),
      image: isBot ? undefined : image,
      imageAlt: getMeta("og:image:alt") ?? getMeta("twitter:image:alt"),
      siteName: getMeta("og:site_name"),
      favicon,
      appleTouchIcon: getLinkHref("apple-touch-icon"),
      twitterSite: getMeta("twitter:site"),
      twitterCreator: getMeta("twitter:creator"),
      cardKind,
      twitterCard,
      ogType,
      videoUrl: isBot ? undefined : videoUrl,
      themeColor: getMeta("theme-color") ?? getMeta("msapplication-TileColor"),
      labels,
      article:
        ogType === "article"
          ? {
              author:
                getMeta("article:author") ??
                getMeta("author") ??
                getMeta("twitter:creator"),
              publishedTime: getMeta("article:published_time"),
              section: getMeta("article:section"),
              tag: getMeta("article:tag"),
            }
          : undefined,
      music: ogType.startsWith("music")
        ? {
            musician: getMeta("music:musician"),
            album: getMeta("music:album"),
            duration: getMeta("music:duration"),
          }
        : undefined,
      video:
        ogType.startsWith("video") || !!videoUrl
          ? {
              director: getMeta("video:director"),
              duration: getMeta("video:duration"),
              videoUrl,
            }
          : undefined,
      app:
        twitterCard === "app"
          ? {
              appStoreUrl: getMeta("twitter:app:url:iphone"),
              playStoreUrl: getMeta("twitter:app:url:googleplay"),
              appName:
                getMeta("twitter:app:name:iphone") ??
                getMeta("twitter:app:name:googleplay"),
            }
          : undefined,
    },
  };
}

interface OEmbed {
  type?: string;
  title?: string;
  author_name?: string;
  author_url?: string;
  provider_name?: string;
  provider_url?: string;
  thumbnail_url?: string;
  html?: string;
  width?: number;
  height?: number;
  url?: string;
}

function oEmbedToMeta(o: OEmbed, originalUrl: string) {
  const isYT = /youtube|youtu\.be/i.test(originalUrl);
  const isTW = /(twitter\.com|x\.com)\/.+\/status\//.test(originalUrl);
  const ytId = isYT ? extractYouTubeId(originalUrl) : null;

  let tweetText: string | undefined;
  if (isTW && o.html) {
    const m =
      o.html.match(/<p[^>]*lang=[^>]*>([\s\S]*?)<\/p>/i) ??
      o.html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    if (m?.[1])
      tweetText = m[1]
        .replace(/<a[^>]*>.*?<\/a>/gi, "")
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .trim();
  }

  const image = ytId
    ? `https://i.ytimg.com/vi/${ytId}/maxresdefault.jpg`
    : o.thumbnail_url;

  const type = o.type ?? "rich";
  let cardKind: "large_image" | "summary" | "video" | "music" = "summary";
  if (type === "video") cardKind = "video";
  if (type === "photo") cardKind = "large_image";
  const providerLower = o.provider_name?.toLowerCase() ?? "";
  if (
    providerLower.includes("spotify") ||
    providerLower.includes("soundcloud") ||
    providerLower.includes("music")
  ) {
    cardKind = "music";
  }

  const providerDomain = (() => {
    try {
      return new URL(o.provider_url ?? originalUrl).hostname;
    } catch {
      return "";
    }
  })();

  return {
    url: originalUrl,
    title: isTW
      ? o.author_name
        ? `@${o.author_name}`
        : (o.title ?? "")
      : (o.title ?? ""),
    description: isTW
      ? tweetText
      : o.author_name
        ? `By ${o.author_name}`
        : undefined,
    image,
    imageAlt: o.title,
    siteName: o.provider_name ?? (isTW ? "X (Twitter)" : undefined),
    favicon: providerDomain ? googleFavicon(providerDomain) : undefined,
    appleTouchIcon: undefined,
    twitterSite: undefined,
    twitterCreator: o.author_url
      ? `@${o.author_url.split("/").pop()}`
      : undefined,
    cardKind,
    twitterCard: type === "video" ? "summary_large_image" : "summary",
    ogType: type === "video" ? "video.other" : "website",
    themeColor: undefined,
    labels: [] as { label: string; value: string }[],
    embedHtml: o.html,
    authorName: o.author_name,
    authorUrl: o.author_url,
    providerName: o.provider_name,
    youtubeId: ytId ?? undefined,
    article: undefined,
    music:
      cardKind === "music"
        ? { musician: o.author_name, album: undefined, duration: undefined }
        : undefined,
    video:
      cardKind === "video"
        ? { director: undefined, duration: undefined, videoUrl: undefined }
        : undefined,
    app: undefined,
    videoUrl: undefined,
    imageWidth: undefined,
    imageHeight: undefined,
    _blocked: false,
  };
}

export async function GET(req: NextRequest) {
  const rawUrl = new URL(req.url).searchParams.get("url");
  if (!rawUrl)
    return NextResponse.json({ error: "Missing url" }, { status: 400 });

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(rawUrl);
    if (!["http:", "https:"].includes(parsedUrl.protocol)) throw new Error();
  } catch {
    return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
  }

  if (isBlockedUrl(rawUrl))
    return NextResponse.json({ error: "Blocked" }, { status: 403 });

  const { hostname } = parsedUrl;
  const cache = "public, max-age=3600, s-maxage=3600";
  const shortCache = "public, max-age=300, s-maxage=300";

  const provider = OEMBED_PROVIDERS.find((p) => p.test(rawUrl));
  if (provider) {
    const oembed = await fetchJson<OEmbed>(provider.endpoint(rawUrl));
    if (oembed?.title || oembed?.author_name) {
      return NextResponse.json(oEmbedToMeta(oembed, rawUrl), {
        headers: { "Cache-Control": cache },
      });
    }
  }

  const html = await fetchHtml(rawUrl);

  if (!html) {
    return NextResponse.json(
      {
        url: rawUrl,
        title: hostname,
        siteName: hostname,
        favicon: googleFavicon(hostname),
        cardKind: "summary",
        twitterCard: "summary",
        ogType: "website",
        labels: [],
        _blocked: false,
      },
      { headers: { "Cache-Control": shortCache } },
    );
  }

  const { isBot, oEmbedHref, meta } = parseHtml(html, rawUrl);

  if (isBot || !meta.title) {
    if (oEmbedHref) {
      const oembed = await fetchJson<OEmbed>(oEmbedHref);
      if (oembed?.title || oembed?.author_name) {
        return NextResponse.json(oEmbedToMeta(oembed, rawUrl), {
          headers: { "Cache-Control": cache },
        });
      }
    }

    return NextResponse.json(
      {
        url: rawUrl,
        title: null,
        siteName: hostname.replace(/^www\./, ""),
        favicon: googleFavicon(hostname),
        cardKind: "summary",
        twitterCard: "summary",
        ogType: "website",
        labels: [],
        _blocked: true,
      },
      { headers: { "Cache-Control": shortCache } },
    );
  }

  return NextResponse.json(
    { ...meta, _blocked: false },
    { headers: { "Cache-Control": cache } },
  );
}
