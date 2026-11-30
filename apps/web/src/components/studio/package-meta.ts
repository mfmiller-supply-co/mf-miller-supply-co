import type { ProductFrontmatter } from "@studio/contracts";

export interface ProductPackageMeta {
    sku: string;
    edition: string;
    monogram: string;
    leftCallout: string;
    rightCallout: string;
    storageSpec: string;
    platformShort: string;
    glowPrimary: string;
    glowSecondary: string;
    rimStroke: string;
    labelColor: string;
}

export const PRODUCT_PACKAGE_META: Record<ProductFrontmatter["accentTheme"], ProductPackageMeta> = {
    homeberry: {
        sku: "MFM-001",
        edition: "EDITION 01 · HOUSEHOLD",
        monogram: "HB",
        leftCallout: "LOCAL SQLITE",
        rightCallout: "HBSYNC01 E2E",
        storageSpec: "SQLite + CRDT",
        platformShort: "iOS · iPad · Mac",
        glowPrimary: "#d86e8f",
        glowSecondary: "#cf9754",
        rimStroke: "rgba(216, 110, 143, 0.52)",
        labelColor: "#e89ab2",
    },
    dispersion: {
        sku: "MFM-002",
        edition: "EDITION 02 · RANGEFINDER",
        monogram: "DP",
        leftCallout: "BIVARIATE PDF",
        rightCallout: "ATLAS SPEC V2",
        storageSpec: "Rust + Swift 6",
        platformShort: "iPhone · Watch",
        glowPrimary: "#6ea887",
        glowSecondary: "#cf9754",
        rimStroke: "rgba(116, 169, 136, 0.56)",
        labelColor: "#8ec4a2",
    },
    sentinel: {
        sku: "MFM-003",
        edition: "EDITION 03 · CONTROL PLANE",
        monogram: "SN",
        leftCallout: "RUST HAP-IP",
        rightCallout: "SCOPED MCP",
        storageSpec: "LAN-Only Hub",
        platformShort: "Linux · macOS",
        glowPrimary: "#d79921",
        glowSecondary: "#b8762c",
        rimStroke: "rgba(215, 153, 33, 0.54)",
        labelColor: "#e6b85c",
    },
};
