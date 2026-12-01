import type { ProductFrontmatter } from "@studio/contracts";

export interface ProductPackageMeta {
    sku: string;
    lot: string;
    edition: string;
    medium: string;
    storageSpec: string;
    platformShort: string;
    netContents: string;
    boxLabel: string;
    sealText: string;
    inTheBox: readonly string[];
    accentHex: string;
}

export const PRODUCT_PACKAGE_META: Record<ProductFrontmatter["accentTheme"], ProductPackageMeta> = {
    homeberry: {
        sku: "MFM-001",
        lot: "LOT 01",
        edition: "HOUSEHOLD EDITION",
        medium: "APPLE SILICON · SQLITE",
        storageSpec: "SQLite + CRDT",
        platformShort: "iOS · iPad · Mac",
        netContents: "0 CLOUD ACCOUNTS",
        boxLabel: "Family Workspace",
        sealText: "LOCAL-FIRST",
        inTheBox: [
            "Native SwiftUI apps (iPhone, iPad, Mac)",
            "On-device SQLite document & checklist store",
            "Optional self-hosted Homeberry Hub (E2EE sync)",
            "Zero accounts, trackers, or cloud lock-in",
        ],
        accentHex: "#d86e8f",
    },
    dispersion: {
        sku: "MFM-002",
        lot: "LOT 02",
        edition: "FIELD INSTRUMENT",
        medium: "RUST CORE · SWIFT 6",
        storageSpec: "Rust + Swift 6",
        platformShort: "iPhone · Watch",
        netContents: "ATLAS SPEC V2",
        boxLabel: "Golf Rangefinder",
        sealText: "MIT MATH",
        inTheBox: [
            "On-course GPS yardage & shot logging",
            "Bivariate Gaussian dispersion & aim engine",
            "MIT-licensed Rust dispersion-math core",
            "Open Course Atlas V2 JSON geometry format",
        ],
        accentHex: "#74a988",
    },
    sentinel: {
        sku: "MFM-003",
        lot: "LOT 03",
        edition: "SELF-HOSTED HUB",
        medium: "RUST BIN · HAP-IP",
        storageSpec: "Single Binary",
        platformShort: "Linux · macOS · Docker",
        netContents: "APACHE 2.0 · V0.1.0",
        boxLabel: "Home Control Plane",
        sealText: "APACHE 2.0",
        inTheBox: [
            "Open-source single-binary Rust control plane (v0.1.0)",
            "Zero-transcode fMP4 camera hub & doorbell intercom",
            "Native pure-Rust Apple Home HAP-IP local bridge",
            "6 full-layout skins, installable PWA, CLI & MCP server",
        ],
        accentHex: "#cf9754",
    },
};
