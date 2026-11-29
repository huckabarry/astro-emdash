import { defineMiddleware } from "astro:middleware";
import { nativeImageFallback } from "./lib/native-image-fallback.mjs";

const SESSION_COOKIE_NAME = "astro-session";
const PRIMARY_HOSTNAME = "afterword.blog";
const LOCAL_HOSTNAMES = new Set(["127.0.0.1", "localhost"]);
const CANONICAL_PAGE_ROUTES = new Map([
	["about", "/about"],
	["hello", "/hello"],
	["colophon", "/colophon"],
]);

function hasSessionCookie(cookieHeader: string | null): boolean {
	if (!cookieHeader) return false;

	return cookieHeader
		.split(";")
		.map((part) => part.trim())
		.some((part) => part === SESSION_COOKIE_NAME || part.startsWith(`${SESSION_COOKIE_NAME}=`));
}

export const onRequest = defineMiddleware(async (context, next) => {
	const { pathname, origin, protocol, hostname, search } = context.url;
	const hasSession = hasSessionCookie(context.request.headers.get("cookie"));

	const pageAliasMatch = pathname.match(/^\/(?:(it)\/)?pages\/([^/]+)$/);
	if (pageAliasMatch) {
		const [, locale, slug] = pageAliasMatch;
		const canonical = CANONICAL_PAGE_ROUTES.get(slug);
		if (canonical) {
			const targetPath = locale ? `/it${canonical}` : canonical;
			const target = new URL(`${targetPath}${search}`, origin);
			context.cache?.set(false);
			return context.redirect(target.toString(), 301);
		}
	}

	// Ensure WebAuthn/passkeys can work by forcing HTTPS for human traffic.
	// (We allow plain HTTP for ACME challenge probes.)
	if (
		protocol === "http:" &&
		!LOCAL_HOSTNAMES.has(hostname) &&
		!pathname.startsWith("/.well-known/acme-challenge/")
	) {
		const httpsUrl = new URL(`https://${hostname}${pathname}${search}`);
		context.cache?.set(false);
		return context.redirect(httpsUrl.toString(), 301);
	}

	// Avoid passkey origin mismatches by redirecting admin traffic away from the workers.dev hostname.
	if (hostname.endsWith(".workers.dev") && pathname.startsWith("/_emdash/")) {
		const target = new URL(`https://${PRIMARY_HOSTNAME}${pathname}${search}`);
		context.cache?.set(false);
		return context.redirect(target.toString(), 302);
	}

	if (pathname === "/_emdash/api/auth/me" && !hasSession) {
		return Response.json(
			{ error: { code: "NOT_AUTHENTICATED", message: "Not authenticated" } },
			{
				status: 401,
				headers: {
					"Cache-Control": "private, no-store",
				},
			},
		);
	}

	const isAdminRoute = pathname.startsWith("/_emdash/admin");
	const isLoginRoute = pathname.startsWith("/_emdash/admin/login");
	const isSetupRoute = pathname.startsWith("/_emdash/admin/setup");

	if (isAdminRoute && !isLoginRoute && !isSetupRoute && !hasSession) {
		const loginUrl = new URL("/_emdash/admin/login", origin);
		loginUrl.searchParams.set("redirect", pathname);
		context.cache?.set(false);
		return context.redirect(loginUrl.toString());
	}

	const response = await next();
	// EmDash's native Images binding accepts at most 20 MB of source bytes.
	// Keep the native pipeline first; retry failed same-origin media transforms
	// through our existing URL-based compatibility resizer, which can accept
	// larger public photographs. Never retry arbitrary remote URLs or non-media.
	const fallback = nativeImageFallback(context.url, context.request.method, response.status);
	if (fallback) {
		context.cache?.set(false);
		await response.body?.cancel().catch(() => undefined);
		return new Response(null, {status: 302, headers: {Location: fallback, "Cache-Control": "private, no-store"}});
	}
	return response;
});
