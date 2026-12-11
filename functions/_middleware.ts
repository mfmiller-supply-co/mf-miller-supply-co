interface Fetcher {
    fetch: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
}

interface MiddlewareEnv {
    ASSETS: Fetcher;
}

interface MiddlewareContext {
    request: Request;
    env: MiddlewareEnv;
    next: () => Promise<Response>;
}

const CONTENT_SIGNAL = "search=yes, ai-input=yes, ai-train=no";
const STATIC_PREFIXES = ["/_next/", "/api/", "/data/", "/wasm/", "/og/", "/md/", "/.well-known/"];
const STATIC_EXT_REGEX = /\.[a-z0-9]+$/i;

function parseQuality(param: string | undefined): number {
    if (!param) {
        return 1;
    }
    const match = /;\s*q=([0-9.]+)/i.exec(param);
    if (!match?.[1]) {
        return 1;
    }
    const parsed = Number.parseFloat(match[1]);
    return Number.isFinite(parsed) ? parsed : 1;
}

/**
 * Returns true when the client explicitly asks for `text/markdown` with quality >= `text/html`.
 * Regular browsers send `text/html,application/xhtml+xml,...;q=0.9,*\/*;q=0.8` (returns false).
 * AI agents sending `Accept: text/markdown` or `Accept: text/markdown, text/html;q=0.9` return true.
 */
function prefersMarkdown(acceptHeader: string | null): boolean {
    if (!acceptHeader || !acceptHeader.toLowerCase().includes("text/markdown")) {
        return false;
    }
    let markdownQ = -1;
    let htmlQ = -1;
    for (const part of acceptHeader.split(",")) {
        const trimmed = part.trim().toLowerCase();
        if (trimmed.startsWith("text/markdown")) {
            markdownQ = Math.max(markdownQ, parseQuality(trimmed));
        } else if (trimmed.startsWith("text/html")) {
            htmlQ = Math.max(htmlQ, parseQuality(trimmed));
        }
    }
    return markdownQ > 0 && markdownQ >= htmlQ;
}

function normalizePagePath(pathname: string): string {
    const trimmed = pathname.replace(/\/+$/, "");
    return trimmed === "" ? "/" : trimmed;
}

function toMarkdownAssetPath(pathname: string): string {
    const normalized = normalizePagePath(pathname);
    if (normalized === "/") {
        return "/md/index.md";
    }
    return `/md${normalized}.md`;
}

function estimateMarkdownTokens(markdown: string): number {
    // Standard ~4 chars/token approximation matching Cloudflare's x-markdown-tokens heuristic
    return Math.max(1, Math.ceil(markdown.length / 4));
}

async function serveMarkdownTwin(
    context: MiddlewareContext,
    url: URL,
    canonicalPathname: string,
): Promise<Response | null> {
    const mdPath = toMarkdownAssetPath(canonicalPathname);
    const assetUrl = new URL(mdPath, url.origin);
    const assetRes = await context.env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
    if (!assetRes.ok) {
        return null;
    }

    const body = await assetRes.text();
    const canonicalUrl = `${url.origin}${canonicalPathname === "/" ? "/" : canonicalPathname}`;
    const headers = new Headers();
    headers.set("Content-Type", "text/markdown; charset=utf-8");
    headers.set("Vary", "Accept");
    headers.set("Content-Signal", CONTENT_SIGNAL);
    headers.set("x-markdown-tokens", String(estimateMarkdownTokens(body)));
    headers.set(
        "Link",
        `<${canonicalUrl}>; rel="canonical", </.well-known/api-catalog>; rel="api-catalog", </.well-known/agent-skills/index.json>; rel="agent-skills", </llms.txt>; rel="describedby"; type="text/markdown"`,
    );
    headers.set("Cache-Control", "public, max-age=300, stale-while-revalidate=3600");
    headers.set("X-Content-Type-Options", "nosniff");

    if (context.request.method === "HEAD") {
        return new Response(null, { status: 200, headers });
    }
    return new Response(body, { status: 200, headers });
}

export async function onRequest(context: MiddlewareContext): Promise<Response> {
    const method = context.request.method.toUpperCase();
    if (method !== "GET" && method !== "HEAD") {
        return context.next();
    }

    const url = new URL(context.request.url);
    const { pathname } = url;

    if (STATIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
        return context.next();
    }

    // Direct `.md` convenience URLs (e.g. `/products/sentinel.md` -> `/md/products/sentinel.md`)
    if (pathname.endsWith(".md") && pathname.length > 3) {
        const canonicalPath = normalizePagePath(pathname.slice(0, -3));
        const mdResponse = await serveMarkdownTwin(context, url, canonicalPath);
        if (mdResponse) {
            return mdResponse;
        }
        return context.next();
    }

    // Next.js App Router client navigation may request `/brand.txt` with `RSC: 1`, while
    // `out/brand.txt` holds the canonical plain-text Brand & Visual System Guide.
    // Route RSC flight requests to Next.js's intact `/brand/__next._full.txt` payload.
    if (pathname === "/brand.txt" && context.request.headers.get("RSC") === "1") {
        const rscUrl = new URL("/brand/__next._full.txt", url.origin);
        return context.env.ASSETS.fetch(new Request(rscUrl.toString(), { method }));
    }

    // Skip other static asset extensions (.xml, .txt, .svg, .png, .ico, .js, .css, etc.)
    if (STATIC_EXT_REGEX.test(pathname)) {
        return context.next();
    }

    const canonicalPath = normalizePagePath(pathname);

    // Content negotiation: serve pre-generated Markdown when agent sends `Accept: text/markdown`
    if (prefersMarkdown(context.request.headers.get("Accept"))) {
        const mdResponse = await serveMarkdownTwin(context, url, canonicalPath);
        if (mdResponse) {
            return mdResponse;
        }
    }

    // Standard HTML response — attach `Vary: Accept` so downstream caches separate HTML & Markdown
    const response = await context.next();
    const contentType = response.headers.get("Content-Type") ?? "";
    if (!contentType.includes("text/html")) {
        return response;
    }

    const nextHeaders = new Headers(response.headers);
    const existingVary = nextHeaders.get("Vary");
    if (!existingVary) {
        nextHeaders.set("Vary", "Accept");
    } else if (!existingVary.toLowerCase().includes("accept")) {
        nextHeaders.set("Vary", `${existingVary}, Accept`);
    }

    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: nextHeaders,
    });
}
