import type { SearchDocument } from "@studio/contracts";
import { describe, expect, it } from "vitest";
import { buildSearchIndex, searchDocuments } from "./index";

const FIXTURE_DOCS: SearchDocument[] = [
    {
        id: "product:homeberry",
        kind: "product",
        title: "Homeberry",
        subtitle: "A private workspace for family life.",
        summary: "Offline-first native Apple workspace for families.",
        href: "/products/homeberry",
        keywords: ["apple", "family", "sqlite", "local-first"],
    },
    {
        id: "product:dispersion",
        kind: "product",
        title: "Dispersion",
        subtitle: "An intelligent golf companion for every round.",
        summary: "Bivariate shot dispersion and open course atlas.",
        href: "/products/dispersion",
        keywords: ["golf", "bivariate", "rust"],
    },
    {
        id: "article:why-golf-averages-lie",
        kind: "article",
        title: "Why Single-Number Golf Averages Lie",
        subtitle: "Bivariate shot dispersion and directional correlation.",
        summary: "Why aiming at the pin often costs strokes.",
        href: "/field-notes/why-golf-averages-lie",
        keywords: ["golf", "statistics", "wasm"],
    },
];

describe("@studio/search", () => {
    it("ranks exact product title matches ahead of body mentions", () => {
        const results = searchDocuments(FIXTURE_DOCS, "dispersion");
        expect(results.length).toBeGreaterThanOrEqual(1);
        expect(results[0]?.document.id).toBe("product:dispersion");
    });

    it("filters accurately by document kind and multi-term queries", () => {
        const results = searchDocuments(FIXTURE_DOCS, "golf statistics", { kinds: ["article"] });
        expect(results).toHaveLength(1);
        expect(results[0]?.document.id).toBe("article:why-golf-averages-lie");
    });

    it("produces deterministically sorted index payloads", () => {
        const index = buildSearchIndex(FIXTURE_DOCS, "2026-11-30T12:00:00.000Z");
        expect(index.documents.map((d) => d.id)).toEqual([
            "article:why-golf-averages-lie",
            "product:dispersion",
            "product:homeberry",
        ]);
    });
});
