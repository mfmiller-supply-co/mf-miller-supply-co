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
            "Native SwiftUI apps (iPhone, iPad, Mac) — free personal & invited use",
            "On-device SQLite store, Connections graph, Ask Homeberry & .prismbackup",
            "E2EE iCloud Sync, Nearby Wi-Fi, native Hub (+ relay), or optional Cloud Hub",
            "Creator-only one-time Family Upgrade (Apple Family Sharing eligible)",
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
        medium: "RUST BIN · 3D TWIN",
        storageSpec: "Single Binary",
        platformShort: "Linux · macOS · Docker",
        netContents: "APACHE 2.0 · V0.4.0",
        boxLabel: "Home Control Plane",
        sealText: "APACHE 2.0",
        inTheBox: [
            "Open-source single-binary Rust control plane (v0.4.0)",
            "Interactive 3D spatial digital twin (.stwin) & House X-Ray",
            "Zero-transcode fMP4 cameras, doorbells & Apple HomeKit HAP-IP",
            "House registry, Flow Studio, 6 skins, PWA, CLI & MCP server",
        ],
        accentHex: "#cf9754",
    },
};
