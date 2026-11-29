import { getSiteSettings, type SearchResult } from "emdash";
import { activityCollections, activityPath } from "./activity-values";
import { activityBySlug } from "./activity-query";
export const searchableCollections = ["posts","pages",...activityCollections];
export async function visibleSearchResults(items:SearchResult[]) {
  // A check-in additionally requires explicit public visibility, not merely a published status.
  const checked=await Promise.all(items.map(async item=>item.collection!=="checkins" || Boolean(await activityBySlug("checkins",item.slug||item.id))));
  return items.filter((_,i)=>checked[i]);
}
export const sectionLabels:Record<string,string>={pages:"Page",posts:"Blog",bluesky:"Status",checkins:"Check-in",albums:"Album",tracks:"Track",books:"Book",movies:"Movie",shows:"Show"};
export function contentPath(collection: string, slug: string, locale = "en") {
  if (activityCollections.some(c=>c===collection)) return activityPath(collection,slug);
  const prefix = locale === "it" ? "/it" : "";
  if (collection === "pages" && ["about", "hello", "colophon"].includes(slug)) return prefix + "/" + slug;
  return prefix + "/" + encodeURIComponent(collection) + "/" + encodeURIComponent(slug);
}
export function searchPath(result: SearchResult) {
  return contentPath(result.collection, result.slug || result.id, result.locale);
}
export async function siteTitle() {
  return (await getSiteSettings())?.title || "Afterword";
}
