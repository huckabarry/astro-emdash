import { search, SearchUnavailableError } from "emdash";
import { searchPath } from "../lib/native-content";
import type { APIRoute } from "astro";
export const GET: APIRoute = async ({ url }) => {
  const query = url.searchParams.get("q")?.trim().slice(0, 200) || "";
  const headers = { "Cache-Control": "private, no-store" };
  if (query.length < 2) return Response.json({ results: [] }, { headers });
  try {
    const response = await search(query, { collections: ["posts", "pages"], status: "published", limit: 8 });
    return Response.json({ results: response.items.map(item => ({
      id: item.id, path: searchPath(item), title: item.title || "Untitled",
      excerpt: (item.snippet || "").replace(/<\/?mark>/g, ""),
      section: item.collection === "pages" ? "Page" : "Blog", publishedAt: ""
    })) }, { headers });
  } catch (error) {
    if (error instanceof SearchUnavailableError) return Response.json({ results: [], error: "Search unavailable" }, { status: 503, headers });
    throw error;
  }
};
