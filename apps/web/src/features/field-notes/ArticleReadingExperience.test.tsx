import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ArticleImageLightbox } from "@/features/field-notes/ArticleImageLightbox";
import { ReadingProgressHud } from "@/features/field-notes/ReadingProgressHud";
import { usePreferencesStore } from "@/stores/preferences-store";

const mockExecuteCommand = vi.fn();

vi.mock("next/navigation", () => ({
    usePathname: () => "/field-notes/concentric-reach-sync-architecture",
}));

vi.mock("@/providers/AppProviders", () => ({
    useStudioCommands: () => ({
        executeCommand: mockExecuteCommand,
        setActiveArticleSlug: vi.fn(),
    }),
}));

describe("ArticleImageLightbox & code copy enhancer", () => {
    beforeEach(() => {
        mockExecuteCommand.mockReset();
        mockExecuteCommand.mockResolvedValue({ ok: true });
    });

    it("opens visible article images in a zoomable lightbox, ignores theme-hidden twins, and supports gallery nav", () => {
        render(
            <div>
                <div data-article-body="true">
                    <figure className="studio-diagram">
                        <img src="/diagram-dark.svg" alt="Dark architecture diagram" />
                        <img
                            src="/diagram-light.svg"
                            alt="Light architecture diagram"
                            style={{ display: "none" }}
                        />
                        <figcaption>Figure 1 — Sync architecture overview.</figcaption>
                    </figure>
                    <figure>
                        <img src="/bench.png" alt="Bench benchmark chart" />
                        <figcaption>Figure 2 — Latency percentiles.</figcaption>
                    </figure>
                </div>
                <ArticleImageLightbox />
            </div>,
        );

        const firstImg = screen.getByAltText("Dark architecture diagram");
        expect(firstImg).toHaveAttribute("data-lightbox-image", "true");
        fireEvent.click(firstImg);

        const lightbox = screen.getByTestId("article-image-lightbox");
        expect(lightbox).toBeInTheDocument();
        expect(within(lightbox).getByText("Figure 1 / 2")).toBeInTheDocument();
        expect(within(lightbox).getByText("Figure 1 — Sync architecture overview.")).toBeInTheDocument();

        // Toggle 100% <-> 200% zoom
        const lightboxImg = screen.getByTestId("article-lightbox-img");
        expect(lightboxImg).toHaveAttribute("data-zoomed", "false");
        fireEvent.click(screen.getByTestId("article-lightbox-zoom-btn"));
        expect(lightboxImg).toHaveAttribute("data-zoomed", "true");

        // Navigate to next image via button and confirm zoom resets
        fireEvent.click(screen.getByTestId("article-lightbox-next-btn"));
        expect(within(lightbox).getByText("Figure 2 / 2")).toBeInTheDocument();
        expect(screen.getByTestId("article-lightbox-img")).toHaveAttribute("data-zoomed", "false");
        expect(within(lightbox).getByText("Figure 2 — Latency percentiles.")).toBeInTheDocument();

        // Close on Escape
        fireEvent.keyDown(lightbox, { key: "Escape" });
        expect(screen.queryByTestId("article-image-lightbox")).not.toBeInTheDocument();
    });

    it("attaches one-tap Copy buttons to code blocks in article prose", async () => {
        const writeText = vi.fn().mockResolvedValue(undefined);
        Object.defineProperty(navigator, "clipboard", {
            value: { writeText },
            configurable: true,
        });

        render(
            <div>
                <div data-article-body="true">
                    <pre>
                        <code>pnpm verify</code>
                    </pre>
                </div>
                <ArticleImageLightbox />
            </div>,
        );

        const copyBtn = screen.getByRole("button", { name: "Copy code block" });
        fireEvent.click(copyBtn);

        await waitFor(() => {
            expect(writeText).toHaveBeenCalledWith("pnpm verify");
            expect(copyBtn.textContent).toBe("Copied");
        });
    });
});

describe("ReadingProgressHud thumb dock QoL controls", () => {
    beforeEach(() => {
        mockExecuteCommand.mockReset();
        mockExecuteCommand.mockResolvedValue({ ok: true });
        usePreferencesStore.getState().resetAll();
    });

    it("provides Contents sheet, Bookmark toggle, and Reader Comfort (Aa) controls on mobile", () => {
        const originalInnerWidth = window.innerWidth;
        const originalScrollY = window.scrollY;
        const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
        Object.defineProperty(window, "innerWidth", { value: 390, configurable: true });
        Object.defineProperty(window, "scrollY", { value: 420, configurable: true });

        try {
            render(
                <ReadingProgressHud
                    slug="concentric-reach-sync-architecture"
                    title="Concentric-Reach Sync"
                    summary="Four nested rings for local-first sync."
                    readingTimeMinutes={8}
                    headings={[
                        { id: "rings", text: "Four Concentric Rings", depth: 2 },
                        { id: "ring-0", text: "Ring 0: Local SQLite", depth: 3 },
                    ]}
                />,
            );

            const dock = screen.getByTestId("article-floating-dock");
            expect(dock).toBeInTheDocument();
            // Portaled directly to document.body so route-transition transforms never trap fixed positioning
            expect(dock.parentElement).toBe(document.body);

            // Bookmark delegates to canonical command
            fireEvent.click(screen.getByTestId("article-dock-bookmark-btn"));
            expect(mockExecuteCommand).toHaveBeenCalledWith("article.bookmark");

            // Contents opens as full-width bottom sheet on mobile
            fireEvent.click(screen.getByTestId("article-dock-toc-trigger"));
            const tocSheet = screen.getByTestId("article-dock-toc-panel");
            expect(tocSheet).toHaveAttribute("data-layout", "sheet");
            expect(screen.getByTestId("article-dock-toc-item-rings")).toBeInTheDocument();
            fireEvent.keyDown(tocSheet, { key: "Escape" });

            // Reader Comfort (Aa) updates font scale, theme command, and triggers print
            fireEvent.click(screen.getByTestId("article-dock-display-trigger"));
            const displaySheet = screen.getByTestId("article-dock-display-panel");
            expect(displaySheet).toHaveAttribute("data-layout", "sheet");

            fireEvent.click(screen.getByTestId("article-dock-font-large"));
            expect(usePreferencesStore.getState().fontScale).toBe("large");

            fireEvent.click(screen.getByTestId("article-dock-theme-light"));
            expect(mockExecuteCommand).toHaveBeenCalledWith("theme.set", { theme: "light" });

            fireEvent.click(screen.getByTestId("article-dock-print-btn"));
            expect(printSpy).toHaveBeenCalledTimes(1);
        } finally {
            printSpy.mockRestore();
            Object.defineProperty(window, "innerWidth", { value: originalInnerWidth, configurable: true });
            Object.defineProperty(window, "scrollY", { value: originalScrollY, configurable: true });
        }
    });

    it("centers the floating dock and its popovers at the bottom on desktop viewports", () => {
        const originalInnerWidth = window.innerWidth;
        const originalInnerHeight = window.innerHeight;
        const originalScrollY = window.scrollY;
        Object.defineProperty(window, "innerWidth", { value: 1280, configurable: true });
        Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
        Object.defineProperty(document.documentElement, "clientWidth", { value: 1280, configurable: true });
        Object.defineProperty(window, "scrollY", { value: 420, configurable: true });

        try {
            render(
                <ReadingProgressHud
                    slug="concentric-reach-sync-architecture"
                    title="Concentric-Reach Sync"
                    summary="Four nested rings for local-first sync."
                    readingTimeMinutes={8}
                    headings={[{ id: "rings", text: "Four Concentric Rings", depth: 2 }]}
                />,
            );

            const dock = screen.getByTestId("article-floating-dock");
            expect(dock.className).toContain("md:left-1/2");
            expect(dock.className).toContain("md:-translate-x-1/2");
            expect(dock.className).toContain("md:right-auto");
            expect(dock.className).toContain("md:bottom-5");

            vi.spyOn(dock, "getBoundingClientRect").mockReturnValue(new DOMRect(460, 740, 360, 40));
            fireEvent.click(screen.getByTestId("article-dock-toc-trigger"));

            const popover = screen.getByTestId("article-dock-toc-panel");
            expect(popover).toHaveAttribute("data-layout", "popover");
            // Dock center is 640px; 288px popover centers at left = 496px
            expect(popover.style.left).toBe("496px");
            expect(popover.style.bottom).toBe("68px");
        } finally {
            Object.defineProperty(window, "innerWidth", { value: originalInnerWidth, configurable: true });
            Object.defineProperty(window, "innerHeight", { value: originalInnerHeight, configurable: true });
            Object.defineProperty(window, "scrollY", { value: originalScrollY, configurable: true });
        }
    });
});
