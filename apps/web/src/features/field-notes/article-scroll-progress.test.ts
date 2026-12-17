import { describe, expect, it } from "vitest";
import { computeArticleProgressPercent } from "./article-scroll-progress";

describe("computeArticleProgressPercent", () => {
    it("measures progress strictly against the article body and ignores trailing footer height", () => {
        // Article ends at y=3000px on a 1000px viewport -> endScrollY = 3000 - 850 = 2150px.
        // Whether the footer below y=3000px is 0px or 2000px tall must not affect the result.
        expect(
            computeArticleProgressPercent({
                scrollY: 0,
                viewportHeight: 1000,
                articleBottomDocumentY: 3000,
            }),
        ).toBe(0);

        expect(
            computeArticleProgressPercent({
                scrollY: 1075,
                viewportHeight: 1000,
                articleBottomDocumentY: 3000,
            }),
        ).toBe(50);

        expect(
            computeArticleProgressPercent({
                scrollY: 2150,
                viewportHeight: 1000,
                articleBottomDocumentY: 3000,
            }),
        ).toBe(100);

        // Scrolling further into the footer clamps cleanly at 100%.
        expect(
            computeArticleProgressPercent({
                scrollY: 3200,
                viewportHeight: 1000,
                articleBottomDocumentY: 3000,
            }),
        ).toBe(100);
    });
});
