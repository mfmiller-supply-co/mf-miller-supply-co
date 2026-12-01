/**
 * Deterministic 12-char SHA-256 fingerprint of apps/web/public/wasm/{studio_wasm.js,studio_wasm_bg.wasm}.
 * Appended as ?v=... when loading WASM assets so browser and Cloudflare edge caches bust automatically
 * whenever new Rust/WASM exports are compiled. Verified by tooling/deployment/verify-export.ts.
 */
export const STUDIO_WASM_BUILD_ID = "b453063ebc5f";
