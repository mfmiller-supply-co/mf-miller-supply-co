import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { STUDIO_WASM_BUILD_ID } from "../../packages/wasm/src/wasm-build-id";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const OUT_DIR = path.join(REPO_ROOT, "apps", "web", "out");

const REQUIRED_FILES = [
    "index.html",
    "products.html",
    "products/homeberry.html",
    "products/dispersion.html",
    "products/sentinel.html",
    "open-works.html",
    "open-works/dispersion-math.html",
    "open-works/course-atlas-spec.html",
    "open-works/homeberry-sync.html",
    "open-works/homeberry-hub.html",
    "open-works/homeberry-relay.html",
    "open-works/faro.html",
    "open-works/prism.html",
    "open-works/sentinel.html",
    "open-works/sentinel-studio.html",
    "open-works/sentinel-weather-station.html",
    "lab.html",
    "lab/shot-dispersion-explorer.html",
    "lab/local-first-sync.html",
    "field-notes.html",
    "field-notes/software-for-the-things-that-matter.html",
    "field-notes/canonical-commands-as-application-architecture.html",
    "field-notes/why-golf-averages-lie.html",
    "changelog.html",
    "about.html",
    "now.html",
    "colophon.html",
    "privacy.html",
    "terms.html",
    "support.html",
    "press.html",
    "brand.html",
    "brand.txt",
    "brand/tokens.json",
    "brand/assets/mfm-mark-dark.svg",
    "brand/assets/mfm-stamp-paper.svg",
    "preferences.txt",
    "principles.html",
    "contact.html",
    "404.html",
    "_headers",
    "favicon.svg",
    "rss.xml",
    "changelog/rss.xml",
    "feed.json",
    "feed.xml",
    "atom.xml",
    "sitemap.xml",
    "robots.txt",
    "humans.txt",
    "llms.txt",
    "llms-full.txt",
    "md/index.md",
    "md/now.md",
    "md/colophon.md",
    "md/privacy.md",
    "md/terms.md",
    "md/support.md",
    "md/press.md",
    "md/products.md",
    "md/products/homeberry.md",
    "md/products/dispersion.md",
    "md/products/sentinel.md",
    "md/field-notes/why-golf-averages-lie.md",
    ".well-known/api-catalog",
    ".well-known/agent-skills/index.json",
    ".well-known/agent-skills/studio-discovery/SKILL.md",
    ".well-known/security.txt",
    "data/company.json",
    "data/products.json",
    "data/open-works.json",
    "data/experiments.json",
    "data/releases.json",
    "data/capabilities.json",
    "data/search-index.json",
    "wasm/studio_wasm.js",
    "wasm/studio_wasm_bg.wasm",
    "og/home.png",
    "og/products-homeberry.png",
    "og/products-dispersion.png",
    "og/products-sentinel.png",
    "og/lab-shot-dispersion-explorer.png",
    "og/lab-local-first-sync.png",
    "og/field-notes-why-golf-averages-lie.png",
    "og/open-works-homeberry-sync.png",
    "og/open-works-homeberry-hub.png",
    "og/open-works-homeberry-relay.png",
    "og/open-works-faro.png",
    "og/open-works-prism.png",
    "og/open-works-sentinel.png",
    "og/open-works-sentinel-studio.png",
    "og/open-works-sentinel-weather-station.png",
    "products/dispersion/pebble-hole7-caddie.webp",
    "products/dispersion/app-calculator.webp",
    "products/dispersion/app-range.webp",
    "products/sentinel/core-dashboard.webp",
    "products/sentinel/core-twin-exterior.webp",
    "products/sentinel/core-twin-cutaway.webp",
    "products/sentinel/core-mobile-twin.webp",
    "products/sentinel/studio-viewport.webp",
    "products/sentinel/ios-sessions.webp",
    "products/sentinel/weather-station-assembled.webp",
];

function walkBytes(dir: string): { totalFiles: number; totalBytes: number } {
    let totalFiles = 0;
    let totalBytes = 0;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
            const sub = walkBytes(full);
            totalFiles += sub.totalFiles;
            totalBytes += sub.totalBytes;
        } else {
            totalFiles += 1;
            totalBytes += fs.statSync(full).size;
        }
    }
    return { totalFiles, totalBytes };
}

function main(): number {
    if (!fs.existsSync(OUT_DIR)) {
        console.error(`Static export directory missing: ${OUT_DIR}. Run pnpm build first.`);
        return 1;
    }

    const errors: string[] = [];

    for (const rel of REQUIRED_FILES) {
        const target = path.join(OUT_DIR, rel);
        if (!fs.existsSync(target)) {
            errors.push(`Missing exported artifact: ${rel}`);
        }
    }

    // Verify drafts NEVER leaked into exported routes, search index, feeds, or sitemap
    const forbiddenDraftMarker = "draft-local-first-sync-notes";
    const draftHtml = path.join(OUT_DIR, "field-notes", `${forbiddenDraftMarker}.html`);
    if (fs.existsSync(draftHtml)) {
        errors.push(`Draft article leaked into static export: ${draftHtml}`);
    }
    const draftOg = path.join(OUT_DIR, "og", `field-notes-${forbiddenDraftMarker}.png`);
    if (fs.existsSync(draftOg)) {
        errors.push(`Draft OG image leaked into static export: ${draftOg}`);
    }

    const draftMd = path.join(OUT_DIR, "md", "field-notes", `${forbiddenDraftMarker}.md`);
    if (fs.existsSync(draftMd)) {
        errors.push(`Draft markdown twin leaked into static export: ${draftMd}`);
    }

    for (const manifest of [
        "data/search-index.json",
        "rss.xml",
        "changelog/rss.xml",
        "feed.json",
        "feed.xml",
        "atom.xml",
        "sitemap.xml",
        "llms.txt",
        "llms-full.txt",
        "md/index.md",
        "md/field-notes.md",
        "md/press.md",
    ]) {
        const full = path.join(OUT_DIR, manifest);
        if (fs.existsSync(full)) {
            const content = fs.readFileSync(full, "utf8");
            if (content.includes(forbiddenDraftMarker)) {
                errors.push(`Draft content leaked into ${manifest}`);
            }
        }
    }

    // Verify index.html delivers meaningful server-rendered HTML without JavaScript
    const homeHtmlPath = path.join(OUT_DIR, "index.html");
    if (fs.existsSync(homeHtmlPath)) {
        const homeHtml = fs.readFileSync(homeHtmlPath, "utf8");
        if (!homeHtml.includes("Software for the things that matter.")) {
            errors.push("index.html is missing primary hero headline in static HTML");
        }
        if (
            !homeHtml.includes("Homeberry") ||
            !homeHtml.includes("Dispersion") ||
            !homeHtml.includes("Sentinel")
        ) {
            errors.push("index.html is missing canonical product names in static HTML");
        }
    }

    // Verify brand.txt was not clobbered by Next.js App Router RSC payload (`out/brand/__next._full.txt`)
    const publicBrandTxtPath = path.join(REPO_ROOT, "apps", "web", "public", "brand.txt");
    const outBrandTxtPath = path.join(OUT_DIR, "brand.txt");
    const outBrandRscPath = path.join(OUT_DIR, "brand", "__next._full.txt");
    if (fs.existsSync(outBrandTxtPath)) {
        const outBrandTxt = fs.readFileSync(outBrandTxtPath, "utf8");
        if (!outBrandTxt.startsWith("# M.F. MILLER SUPPLY CO.")) {
            errors.push("out/brand.txt does not start with the canonical Brand & Visual System Guide header");
        }
        if (outBrandTxt.includes("/_next/static/chunks/")) {
            errors.push(
                "out/brand.txt contains Next.js RSC flight data instead of the plain-text brand guide",
            );
        }
        if (fs.existsSync(publicBrandTxtPath)) {
            const publicBrandTxt = fs.readFileSync(publicBrandTxtPath, "utf8");
            if (outBrandTxt !== publicBrandTxt) {
                errors.push("out/brand.txt does not match apps/web/public/brand.txt");
            }
        }
    }
    if (!fs.existsSync(outBrandRscPath)) {
        errors.push("Missing exported Next.js RSC fallback artifact: brand/__next._full.txt");
    }

    // Verify RFC 9116 /.well-known/security.txt contains canonical contact and policy directives
    const outSecurityTxtPath = path.join(OUT_DIR, ".well-known", "security.txt");
    if (fs.existsSync(outSecurityTxtPath)) {
        const securityTxt = fs.readFileSync(outSecurityTxtPath, "utf8");
        for (const requiredDirective of [
            "Contact: mailto:hello@mfmillersupplyco.com",
            "Canonical: https://mfmillersupplyco.com/.well-known/security.txt",
            "Policy: https://mfmillersupplyco.com/support#security",
        ]) {
            if (!securityTxt.includes(requiredDirective)) {
                errors.push(`out/.well-known/security.txt is missing "${requiredDirective}"`);
            }
        }
    }

    // Verify Cloudflare Pages _headers detaches global Content-Signal before route-level overrides
    const headersPath = path.join(OUT_DIR, "_headers");
    if (fs.existsSync(headersPath)) {
        const lines = fs.readFileSync(headersPath, "utf8").split(/\r?\n/);
        let currentRoute = "";
        let detachedContentSignal = false;
        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith("#")) {
                continue;
            }
            if (!rawLine.startsWith(" ") && !rawLine.startsWith("\t")) {
                currentRoute = line;
                detachedContentSignal = false;
                continue;
            }
            if (currentRoute !== "/*") {
                if (/^!\s*content-signal$/i.test(line)) {
                    detachedContentSignal = true;
                } else if (/^content-signal\s*:/i.test(line) && !detachedContentSignal) {
                    errors.push(
                        `_headers route "${currentRoute}" sets Content-Signal without detaching global header via "! Content-Signal" first`,
                    );
                }
            }
        }
    }

    // Verify WASM cache-busting build ID matches the exported studio_wasm.js + studio_wasm_bg.wasm bytes
    const wasmJsPath = path.join(OUT_DIR, "wasm", "studio_wasm.js");
    const wasmBinPath = path.join(OUT_DIR, "wasm", "studio_wasm_bg.wasm");
    if (fs.existsSync(wasmJsPath) && fs.existsSync(wasmBinPath)) {
        const hash = crypto.createHash("sha256");
        hash.update(fs.readFileSync(wasmJsPath));
        hash.update(fs.readFileSync(wasmBinPath));
        const actualId = hash.digest("hex").slice(0, 12);
        if (actualId !== STUDIO_WASM_BUILD_ID) {
            errors.push(
                `STUDIO_WASM_BUILD_ID (${STUDIO_WASM_BUILD_ID}) does not match exported WASM assets (${actualId}). Update packages/wasm/src/wasm-build-id.ts.`,
            );
        }
    }

    if (errors.length > 0) {
        for (const err of errors) {
            console.error(`[DEPLOY CHECK ERROR] ${err}`);
        }
        return 1;
    }

    const stats = walkBytes(OUT_DIR);
    const wasmBytes = fs.statSync(path.join(OUT_DIR, "wasm", "studio_wasm_bg.wasm")).size;
    console.log(
        `Cloudflare Pages export check passed: ${stats.totalFiles} files, ${(stats.totalBytes / 1024).toFixed(1)} KiB total, WASM binary ${(wasmBytes / 1024).toFixed(1)} KiB, zero draft leakage.`,
    );
    return 0;
}

process.exit(main());
