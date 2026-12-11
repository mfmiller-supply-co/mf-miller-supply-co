import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const PUBLIC_BRAND_TXT = path.join(REPO_ROOT, "apps", "web", "public", "brand.txt");
const OUT_DIR = path.join(REPO_ROOT, "apps", "web", "out");
const OUT_BRAND_TXT = path.join(OUT_DIR, "brand.txt");
const OUT_BRAND_RSC_FALLBACK = path.join(OUT_DIR, "brand", "__next._full.txt");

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
    // flight payload at `out/brand.txt`, overwriting the copied `public/brand.txt` guide.
    // Next.js 16.5+ no longer emits a duplicate `out/brand/__next._full.txt`, so preserve the
    // generated RSC flight payload at `out/brand/__next._full.txt` before restoring `brand.txt`
    // for RSC requests handled by `functions/_middleware.ts`.
    if (fs.existsSync(OUT_BRAND_TXT) && !fs.existsSync(OUT_BRAND_RSC_FALLBACK)) {
        const exportedBrandTxt = fs.readFileSync(OUT_BRAND_TXT, "utf8");
        if (!exportedBrandTxt.startsWith("# M.F. MILLER SUPPLY CO.")) {
            fs.mkdirSync(path.dirname(OUT_BRAND_RSC_FALLBACK), { recursive: true });
            fs.copyFileSync(OUT_BRAND_TXT, OUT_BRAND_RSC_FALLBACK);
            console.log(
                `Preserved Next.js RSC flight payload (${exportedBrandTxt.length} bytes) at apps/web/out/brand/__next._full.txt.`,
            );
        }
    }

    fs.copyFileSync(PUBLIC_BRAND_TXT, OUT_BRAND_TXT);
    console.log(
        `Restored canonical public/brand.txt (${brandText.length} bytes) over Next.js RSC flight file in apps/web/out/brand.txt.`,
    );
    return 0;
}

process.exit(main());
