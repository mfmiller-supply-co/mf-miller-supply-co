import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePreferencesStore } from "@/stores/preferences-store";
import { type ArticleSummaryItem, FieldNotesBrowser } from "./FieldNotesBrowser";

const ARTICLES: ArticleSummaryItem[] = [
    {
        frontmatter: {
            id: "why-golf-averages-lie",
            slug: "why-golf-averages-lie",
            title: "Why Single-Number Golf Averages Lie",
            subtitle: "Bivariate shot dispersion",
            summary: "Covariance ellipses and asymmetric hazards.",
            status: "published",
            category: "engineering",
            tags: ["statistics", "golf"],
            author: "Matt Miller",
            publishedAt: "2026-11-24",
            relatedProducts: ["dispersion"],
            relatedOpenWorks: [],
            relatedExperiments: [],
            featured: true,
        },
        readingTimeMinutes: 4,
        formattedDate: "November 24, 2026",
    },
    {
        frontmatter: {
            id: "software-for-the-things-that-matter",
            slug: "software-for-the-things-that-matter",
            title: "Software for the Things That Matter",
            subtitle: "Why we are building in the Lehigh Valley",
            summary: "Independent studio philosophy.",
            status: "published",
            category: "independence",
            tags: ["studio"],
            author: "Matt Miller",
            publishedAt: "2026-11-30",
            relatedProducts: ["homeberry"],
            relatedOpenWorks: [],
            relatedExperiments: [],
            featured: true,
        },
        readingTimeMinutes: 3,
        formattedDate: "November 30, 2026",
    },
];

describe("FieldNotesBrowser", () => {
    beforeEach(() => {
        usePreferencesStore.getState().resetAll();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("filters articles by category and saved bookmarks", async () => {
        const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
            new Response(JSON.stringify({ ok: true, bySlug: {} }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }),
        );
        usePreferencesStore.getState().toggleBookmark("why-golf-averages-lie");
        render(<FieldNotesBrowser articles={ARTICLES} />);

        await waitFor(() => {
            expect(fetchMock).toHaveBeenCalledTimes(1);
        });

        expect(screen.getByText("Why Single-Number Golf Averages Lie")).toBeInTheDocument();
        expect(screen.getByText("Software for the Things That Matter")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Saved (1)" }));
        expect(screen.getByText("Why Single-Number Golf Averages Lie")).toBeInTheDocument();
        expect(screen.queryByText("Software for the Things That Matter")).not.toBeInTheDocument();
    });

    it("loads batched reactions and displays compact non-zero badges per article", async () => {
        const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
            new Response(
                JSON.stringify({
                    ok: true,
                    bySlug: {
                        "why-golf-averages-lie": { helpful: 3, insightful: 1, craft: 0, fire: 0 },
                        "software-for-the-things-that-matter": {
                            helpful: 0,
                            insightful: 0,
                            craft: 0,
                            fire: 0,
                        },
                    },
                    storageConfigured: true,
                }),
                { status: 200, headers: { "Content-Type": "application/json" } },
            ),
        );

        render(<FieldNotesBrowser articles={ARTICLES} />);

        await waitFor(() => {
            expect(screen.getByTestId("listing-reactions-why-golf-averages-lie")).toBeInTheDocument();
        });

        const badges = screen.getByTestId("listing-reactions-why-golf-averages-lie");
        expect(badges).toHaveTextContent("3");
        expect(badges).toHaveTextContent("1");
        expect(badges).toHaveAttribute("href", "/field-notes/why-golf-averages-lie#reactions");
        expect(
            screen.queryByTestId("listing-reactions-software-for-the-things-that-matter"),
        ).not.toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith(
            "/api/reactions?slugs=why-golf-averages-lie%2Csoftware-for-the-things-that-matter",
            expect.objectContaining({ headers: { Accept: "application/json" } }),
        );
    });
});
