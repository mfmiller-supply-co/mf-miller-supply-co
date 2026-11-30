import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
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

    it("filters articles by category and saved bookmarks", () => {
        usePreferencesStore.getState().toggleBookmark("why-golf-averages-lie");
        render(<FieldNotesBrowser articles={ARTICLES} />);

        expect(screen.getByText("Why Single-Number Golf Averages Lie")).toBeInTheDocument();
        expect(screen.getByText("Software for the Things That Matter")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Saved (1)" }));
        expect(screen.getByText("Why Single-Number Golf Averages Lie")).toBeInTheDocument();
        expect(screen.queryByText("Software for the Things That Matter")).not.toBeInTheDocument();
    });
});
