import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const PUBLIC_BRAND_TXT = path.join(REPO_ROOT, "apps", "web", "public", "brand.txt");
const OUT_DIR = path.join(REPO_ROOT, "apps", "web", "out");
const OUT_BRAND_TXT = path.join(OUT_DIR, "brand.txt");

function main(): number {
    if (!fs.existsSync(OUT_DIR)) {
        console.error(`[POST-EXPORT ERROR] Export directory not found: ${OUT_DIR}`);
        return 1;
    }

    if (!fs.existsSync(PUBLIC_BRAND_TXT)) {
        console.error(`[POST-EXPORT ERROR] Canonical brand guide missing: ${PUBLIC_BRAND_TXT}`);
        return 1;
    }

    const brandText = fs.readFileSync(PUBLIC_BRAND_TXT, "utf8");
    if (!brandText.startsWith("# M.F. MILLER SUPPLY CO.")) {
        console.error(
            `[POST-EXPORT ERROR] Unexpected contents in ${PUBLIC_BRAND_TXT}; refusing to overwrite export.`,
        );
        return 1;
    }

    // Next.js static export (`output: "export"`, `trailingSlash: false`) emits an App Router RSC
    // flight payload at `out/brand.txt` alongside `out/brand/__next._full.txt`, overwriting the
    // copied `public/brand.txt` guide. Restore the canonical plain-text guide while preserving
    // `out/brand/__next._full.txt` for RSC requests handled by `functions/_middleware.ts`.
    fs.copyFileSync(PUBLIC_BRAND_TXT, OUT_BRAND_TXT);
    console.log(
        `Restored canonical public/brand.txt (${brandText.length} bytes) over Next.js RSC flight file in apps/web/out/brand.txt.`,
    );
    return 0;
}

process.exit(main());
