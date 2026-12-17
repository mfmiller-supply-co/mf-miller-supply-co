import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadStudioContent, renderMarkdown, validateStudioContent } from "./index";

const CONTENT_DIR = path.resolve(__dirname, "..", "..", "..", "content");

describe("@studio/content", () => {
    it("validates all repository content with zero schema or cross-reference errors", () => {
        const issues = validateStudioContent(CONTENT_DIR);
        expect(issues).toEqual([]);
    });

    it("excludes draft articles by default and includes them only when requested", () => {
        const published = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: false });
        const all = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: true });

        expect(published.products.map((p) => p.frontmatter.slug)).toEqual([
            "homeberry",
            "dispersion",
            "sentinel",
        ]);
        expect(published.articles.some((a) => a.frontmatter.slug === "draft-local-first-sync-notes")).toBe(
            false,
        );
        expect(all.articles.some((a) => a.frontmatter.slug === "draft-local-first-sync-notes")).toBe(true);
    });

    it("renders headings with anchor IDs and KaTeX mathematical expressions", () => {
        const rendered = renderMarkdown(
            "## Covariance Matrix\n\nInline $\\sigma_x$ and display:\n\n$$\\chi^2_2(p) = -2\\ln(1-p)$$\n",
        );
        expect(rendered.headings).toEqual([{ id: "covariance-matrix", text: "Covariance Matrix", depth: 2 }]);
        expect(rendered.html).toContain("katex");
        expect(rendered.readingTimeMinutes).toBeGreaterThanOrEqual(1);
    });

    it("wraps Markdown tables in a scrollable hairline studio-table-wrap container", () => {
        const rendered = renderMarkdown("| Ring | Transport |\n| :--- | :--- |\n| Core | SQLite WAL |\n");
        expect(rendered.html).toContain('<div class="studio-table-wrap"');
        expect(rendered.html).toContain("<table>");
        expect(rendered.html).toContain("</table></div>");
    });
});
