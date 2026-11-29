/** Fallback only on a server failure of a native public-media image transform. */
export function nativeImageFallback(url, method, status) {
  if (url.pathname !== "/_image" || !["GET","HEAD"].includes(method) || ![500,502,503,504].includes(status)) return null;
  const href = url.searchParams.get("href");
  if (!href) return null;
  let source;
  try { source = new URL(href, url.origin); } catch { return null; }
  if (source.origin !== url.origin || source.username || source.password || source.search || source.hash) return null;
  const match = source.pathname.match(/^\/_emdash\/api\/media\/file\/([a-zA-Z0-9_-]+(?:\.[a-zA-Z0-9]+)?)$/);
  if (!match) return null;
  const width = Number(url.searchParams.get("w"));
  if (!Number.isInteger(width) || width < 1 || width > 12000) return null;
  // For larger variants, preserve the original rather than silently downscale
  // it to the old 1800px lightbox preset.
  if (width > 1800) return source.href;
  const preset = width <= 360 ? "thumb-sm" : width <= 720 ? "thumb-md" : width <= 1080 ? "thumb" : "large";
  const result = new URL("/gallery-images/" + preset + "/native-fallback/" + match[1], url.origin);
  result.searchParams.set("src", source.href);
  return result.href;
}
