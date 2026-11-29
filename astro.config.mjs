import { fileURLToPath } from "node:url";

import cloudflare from "@astrojs/cloudflare";
import { cacheCloudflare } from "@astrojs/cloudflare/cache";
import react from "@astrojs/react";
import { d1, r2, sandbox } from "@emdash-cms/cloudflare";
import { atproto as atmosphereAuth } from "@emdash-cms/auth-atproto";
import { embedsPlugin } from "@emdash-cms/plugin-embeds";
import { formsPlugin } from "@emdash-cms/plugin-forms";
import webhookNotifierPlugin from "@emdash-cms/plugin-webhook-notifier";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";
import { afterwordEmailPlugin } from "./src/plugins/afterword-email/index";
import atprotoPlugin from "./src/plugins/afterword-atproto/index.mjs";

export default defineConfig({
	site: "https://afterword.blog",
	output: "server",
	adapter: cloudflare(),
	cache: { provider: cacheCloudflare() },
	// Cache only public CMS archive routes. Preview, admin and external feeds stay outside these rules.
	routeRules: {
		"/posts": { maxAge: 300, swr: 60, tags: ["posts"] },
		"/posts/[slug]": { maxAge: 300, swr: 60, tags: ["posts"] },
		"/tags/[slug]": { maxAge: 300, swr: 60, tags: ["posts", "emdash:taxonomy:tag"] },
		"/category/[slug]": { maxAge: 300, swr: 60, tags: ["posts", "emdash:taxonomy:category"] },
		"/pages/[slug]": { maxAge: 300, swr: 60, tags: ["pages"] },
		"/it/pages/[slug]": { maxAge: 300, swr: 60, tags: ["pages"] },
		"/it/posts/[slug]": { maxAge: 300, swr: 60, tags: ["posts"] },
	},
	vite: {
		resolve: {
			alias: {
				"afterword-atproto": fileURLToPath(new URL("./src/plugins/afterword-atproto", import.meta.url)),
			},
		},
		optimizeDeps: {
			exclude: [
				"emdash",
				"emdash/astro",
				"@emdash-cms/cloudflare",
				"@emdash-cms/plugin-atproto",
				"@emdash-cms/plugin-embeds",
				"@emdash-cms/plugin-forms",
				"@emdash-cms/plugin-webhook-notifier",
				"@astrojs/cloudflare",
			],
		},
		build: {
			chunkSizeWarningLimit: 1500,
		},
	},
	prefetch: {
		prefetchAll: false,
		defaultStrategy: "hover",
	},
	fonts: [
		{
			provider: fontProviders.local(),
			name: "Afterword Fira Sans",
			cssVariable: "--font-sans",
			fallbacks: ["sans-serif"],
			display: "optional",
			options: {
				variants: [
					{ src: ["./src/assets/fonts/fira-sans-latin-400-normal.woff2"], weight: 400, style: "normal" },
					{ src: ["./src/assets/fonts/fira-sans-latin-600-normal.woff2"], weight: 600, style: "normal" },
					{ src: ["./src/assets/fonts/fira-sans-latin-800-normal.woff2"], weight: 800, style: "normal" },
					{ src: ["./src/assets/fonts/fira-sans-latin-800-normal.woff2"], weight: 900, style: "normal" },
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: "Afterword IBM Plex Mono",
			cssVariable: "--font-mono",
			fallbacks: ["monospace"],
			display: "optional",
			options: {
				variants: [
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-400-normal.woff2"], weight: 400, style: "normal" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-400-italic.woff2"], weight: 400, style: "italic" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-500-normal.woff2"], weight: 500, style: "normal" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-500-italic.woff2"], weight: 500, style: "italic" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-600-normal.woff2"], weight: 600, style: "normal" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-600-italic.woff2"], weight: 600, style: "italic" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-700-normal.woff2"], weight: 700, style: "normal" },
					{ src: ["./src/assets/fonts/ibm-plex-mono-latin-700-italic.woff2"], weight: 700, style: "italic" },
				],
			},
		},
	],
	i18n: {
		defaultLocale: "en",
		locales: ["en", "it"],
	},
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			siteUrl: "https://afterword.blog",
			toolbar: "client",
			// Keep existing login and restrict the new provider to the configured owner DID.
			authProviders: [atmosphereAuth({ allowedDIDs: ["did:plc:vt4k6d3e5rjw65cuzaf3nufq"], defaultRole: 10 })],
			sandboxRunner: sandbox(),
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [
				atprotoPlugin,
				formsPlugin(),
				webhookNotifierPlugin,
				afterwordEmailPlugin(),
				embedsPlugin(),
			],
		}),
	],
	devToolbar: { enabled: false },
});
