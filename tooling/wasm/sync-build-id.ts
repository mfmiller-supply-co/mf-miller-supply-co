import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const WASM_DIR = path.join(REPO_ROOT, "apps", "web", "public", "wasm");
const TARGET_FILE = path.join(REPO_ROOT, "packages", "wasm", "src", "wasm-build-id.ts");

const jsPath = path.join(WASM_DIR, "studio_wasm.js");
const wasmPath = path.join(WASM_DIR, "studio_wasm_bg.wasm");

if (!fs.existsSync(jsPath) || !fs.existsSync(wasmPath)) {
    console.error("Missing compiled WASM artifacts in apps/web/public/wasm/. Run wasm-pack first.");
    process.exit(1);
}

const hash = crypto.createHash("sha256");
hash.update(fs.readFileSync(jsPath));
hash.update(fs.readFileSync(wasmPath));
const buildId = hash.digest("hex").slice(0, 12);

const source = `/**
 * Deterministic 12-char SHA-256 fingerprint of apps/web/public/wasm/{studio_wasm.js,studio_wasm_bg.wasm}.
 * Appended as ?v=... when loading WASM assets so browser and Cloudflare edge caches bust automatically
 * whenever new Rust/WASM exports are compiled. Verified by tooling/deployment/verify-export.ts.
 */
export const STUDIO_WASM_BUILD_ID = "${buildId}";
`;

fs.writeFileSync(TARGET_FILE, source, "utf8");
console.log(`Synced STUDIO_WASM_BUILD_ID = ${buildId}`);
