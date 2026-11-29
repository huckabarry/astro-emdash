# Native EmDash frontend alignment
The custom Afterword appearance, external feeds, gallery and imported archives are retained. This branch adopts native search, taxonomy pagination, author credits, per-page SEO, preview handling, branding, menus, widget areas and route caching. The Astro and Cloudflare adapter versions match the generation of EmDash 1.6's official Blog template. Existing public URLs remain supported.

## Production schema reconciliation
After a successful build, inspect the live schema and capture a D1 recovery point. Enable preview support and explicit /posts/{slug} and /pages/{slug} patterns; enable SEO on pages. Preserve all custom fields and entries. The empty Recipes collection has frontend routes rather than being removed. Seed empty primary/footer menus with the existing fallback links only if still empty; never overwrite user-managed menus. Preserve Italian page aliases and verify preview links in both languages. No seed reset, content import, deletion, publication, plugin reconfiguration or external social delivery is required.

## Validation
Run frozen dependency install, typecheck and production build. In an isolated deployment verify old archive search, paginated tags, public pages, valid/invalid draft preview and cache privacy, SEO, author credits, language links, widgets, and the existing gallery, feeds and social integrations. Compare live D1 counts before and after any schema change. Do not merge a failed build.
