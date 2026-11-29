import { getSeoMeta, getSiteSettings, type SearchResult } from "emdash";
export function contentPath(collection: string, slug: string, locale = "en") {
  const prefix = locale === "it" ? "/it" : "";
  if (collection === "pages" && ["about", "hello", "colophon"].includes(slug)) return prefix + "/" + slug;
  return prefix + "/" + encodeURIComponent(collection) + "/" + encodeURIComponent(slug);
}
export function searchPath(result: SearchResult) {
  return contentPath(result.collection, result.slug || result.id, result.locale);
}
export async function siteTitle() {
  return (await getSiteSettings()).title || "Afterword";
}
