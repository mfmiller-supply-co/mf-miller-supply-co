import fs from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { onRequest } from "../../functions/_middleware";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const HEADERS_PATH = path.join(REPO_ROOT, "apps", "web", "public", "_headers");

interface ParsedRule {
    route: string;
    entries: string[];
}

function parsePagesHeaders(raw: string): ParsedRule[] {
    const rules: ParsedRule[] = [];
    let current: ParsedRule | null = null;
    for (const line of raw.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith("#")) {
            continue;
        }
        if (!line.startsWith(" ") && !line.startsWith("\t")) {
            current = { route: trimmed, entries: [] };
            rules.push(current);
        } else if (current) {
            current.entries.push(trimmed);
        }
    }
    return rules;
}

describe("Cloudflare Pages _headers", () => {
    it("detaches global Content-Signal before overriding it on noindex routes", () => {
        const raw = fs.readFileSync(HEADERS_PATH, "utf8");
        const rules = parsePagesHeaders(raw);
        const globalRule = rules.find((rule) => rule.route === "/*");
        expect(globalRule).toBeDefined();

        const globalHeaders = new Set(
            (globalRule?.entries ?? [])
                .filter((entry) => entry.includes(":"))
                .map((entry) => entry.split(":")[0]?.trim().toLowerCase()),
        );
        expect(globalHeaders.has("content-signal")).toBe(true);

        const noindexRoutes = ["/preferences.txt", "/brand.txt", "/brand", "/brand/*"];
        for (const route of noindexRoutes) {
            const rule = rules.find((candidate) => candidate.route === route);
            expect(rule, `Expected _headers rule for ${route}`).toBeDefined();
            const entries = rule?.entries ?? [];
            expect(entries).toContain("X-Robots-Tag: noindex, nofollow, noarchive");

            const detachIndex = entries.findIndex((entry) => /^!\s*content-signal$/i.test(entry));
            const overrideIndex = entries.findIndex((entry) =>
                /^content-signal\s*:\s*search=no,\s*ai-input=yes,\s*ai-train=no$/i.test(entry),
            );
            expect(detachIndex, `${route} must detach Content-Signal`).toBeGreaterThanOrEqual(0);
            expect(overrideIndex, `${route} must set search=no Content-Signal`).toBeGreaterThan(detachIndex);
        }

        // Guard against any future route duplicating a header defined in `/*` without detaching it
        for (const rule of rules) {
            if (rule.route === "/*") {
                continue;
            }
            const detached = new Set<string>();
            for (const entry of rule.entries) {
                if (entry.startsWith("!")) {
                    detached.add(entry.slice(1).trim().toLowerCase());
                    continue;
                }
                const headerName = entry.split(":")[0]?.trim().toLowerCase() ?? "";
                if (globalHeaders.has(headerName)) {
                    expect(
                        detached.has(headerName),
                        `Route ${rule.route} overrides global header "${headerName}" without "! ${headerName}"`,
                    ).toBe(true);
                }
            }
        }
    });
});

describe("Cloudflare Pages _middleware", () => {
    it("passes normal GET /brand.txt through to static plain-text asset", async () => {
        const nextResponse = new Response("# M.F. MILLER SUPPLY CO. — BRAND & VISUAL SYSTEM GUIDE\n", {
            status: 200,
            headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
        const next = vi.fn(async () => nextResponse);
        const assetsFetch = vi.fn(async () => new Response("unexpected", { status: 500 }));

        const response = await onRequest({
            request: new Request("https://mfmillersupplyco.com/brand.txt", { method: "GET" }),
            env: { ASSETS: { fetch: assetsFetch } },
            next,
        });

        expect(next).toHaveBeenCalledTimes(1);
        expect(assetsFetch).not.toHaveBeenCalled();
        expect(await response.text()).toContain("BRAND & VISUAL SYSTEM GUIDE");
    });

    it("routes RSC flight requests for /brand.txt to /brand/__next._full.txt", async () => {
        const next = vi.fn(async () => new Response("unexpected", { status: 500 }));
        const assetsFetch = vi.fn(async (input: RequestInfo | URL) => {
            const url = input instanceof Request ? input.url : String(input);
            expect(url).toBe("https://mfmillersupplyco.com/brand/__next._full.txt");
            return new Response('1:"/_next/static/chunks/test.js"\n', {
                status: 200,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
            });
        });

        const response = await onRequest({
            request: new Request("https://mfmillersupplyco.com/brand.txt?_rsc=abc123", {
                method: "GET",
                headers: { RSC: "1" },
            }),
            env: { ASSETS: { fetch: assetsFetch } },
            next,
        });

        expect(assetsFetch).toHaveBeenCalledTimes(1);
        expect(next).not.toHaveBeenCalled();
        expect(await response.text()).toContain("/_next/static/chunks/test.js");
    });
});
