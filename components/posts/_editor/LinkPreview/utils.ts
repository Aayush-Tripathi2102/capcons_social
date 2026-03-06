export function getDomain(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function fmtDate(iso?: string) {
  if (!iso) return undefined;
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export function fmtDuration(s?: string | number) {
  if (!s) return undefined;
  const n = typeof s === "string" ? parseInt(s, 10) : s;
  if (isNaN(n)) return String(s);
  const h = Math.floor(n / 3600),
    m = Math.floor((n % 3600) / 60),
    sec = Math.floor(n % 60);
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`
    : `${m}:${String(sec).padStart(2, "0")}`;
}
