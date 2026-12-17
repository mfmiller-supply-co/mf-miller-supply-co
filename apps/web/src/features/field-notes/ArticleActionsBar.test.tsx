import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ArticleActionsBar } from "./ArticleActionsBar";

const mockExecuteCommand = vi.fn();
const mockSetActiveArticleSlug = vi.fn();

vi.mock("@/providers/AppProviders", () => ({
    useStudioCommands: () => ({
        executeCommand: mockExecuteCommand,
        setActiveArticleSlug: mockSetActiveArticleSlug,
    }),
}));

describe("ArticleActionsBar & ArticleShareMenu", () => {
    beforeEach(() => {
        mockExecuteCommand.mockReset();
        mockExecuteCommand.mockResolvedValue({ ok: true, commandId: "article.copy-markdown" });
        mockSetActiveArticleSlug.mockReset();
    });

    it("opens share menu with standard channels plus Copy as Markdown and closes on Escape", async () => {
        render(
            <ArticleActionsBar
                slug="concentric-reach-sync-architecture"
                title="Concentric-Reach Sync"
                summary="Four nested rings for local-first sync."
            />,
        );

        expect(mockSetActiveArticleSlug).toHaveBeenCalledWith("concentric-reach-sync-architecture");

        const shareTrigger = screen.getByTestId("article-header-share-trigger");
        fireEvent.click(shareTrigger);

        expect(screen.getByTestId("article-header-share-menu")).toBeInTheDocument();
        expect(screen.getByTestId("article-header-share-copy-link")).toBeInTheDocument();
        expect(screen.getByTestId("article-header-share-copy-markdown")).toBeInTheDocument();
        expect(screen.getByTestId("article-header-share-view-markdown")).toHaveAttribute(
            "href",
            "/md/field-notes/concentric-reach-sync-architecture.md",
        );
        expect(screen.getByTestId("article-header-share-channel-x")).toHaveAttribute(
            "href",
            expect.stringContaining("x.com/intent/tweet"),
        );
        expect(screen.getByTestId("article-header-share-channel-hacker-news")).toHaveAttribute(
            "href",
            expect.stringContaining("news.ycombinator.com/submitlink"),
        );
        expect(screen.getByTestId("article-header-share-channel-reddit")).toHaveAttribute(
            "href",
            expect.stringContaining("reddit.com/submit"),
        );
        expect(screen.getByTestId("article-header-share-channel-linkedin")).toHaveAttribute(
            "href",
            expect.stringContaining("linkedin.com/sharing/share-offsite"),
        );
        expect(screen.getByTestId("article-header-share-channel-email")).toHaveAttribute(
            "href",
            expect.stringContaining("mailto:"),
        );

        fireEvent.click(screen.getByTestId("article-header-share-copy-markdown"));
        await waitFor(() => {
            expect(mockExecuteCommand).toHaveBeenCalledWith("article.copy-markdown");
        });
        expect(screen.queryByTestId("article-header-share-menu")).not.toBeInTheDocument();

        // Re-open and verify Escape closes cleanly
        fireEvent.click(shareTrigger);
        const menu = screen.getByTestId("article-header-share-menu");
        fireEvent.keyDown(menu, { key: "Escape" });
        expect(screen.queryByTestId("article-header-share-menu")).not.toBeInTheDocument();
    });

    it("opens a full-width native bottom sheet on mobile viewports instead of a floating dropdown", () => {
        const originalInnerWidth = window.innerWidth;
        const originalInnerHeight = window.innerHeight;
        Object.defineProperty(window, "innerWidth", { value: 375, configurable: true });
        Object.defineProperty(window, "innerHeight", { value: 812, configurable: true });
        try {
            render(
                <ArticleActionsBar
                    slug="concentric-reach-sync-architecture"
                    title="Concentric-Reach Sync"
                    summary="Four nested rings for local-first sync."
                />,
            );
            const shareTrigger = screen.getByTestId("article-header-share-trigger");
            fireEvent.click(shareTrigger);

            const sheet = screen.getByTestId("article-header-share-menu");
            expect(sheet).toHaveAttribute("data-layout", "sheet");
            expect(sheet.className).toContain("inset-x-0");
            expect(sheet.className).toContain("bottom-0");
            expect(screen.getByText("Share Field Note")).toBeInTheDocument();
            expect(screen.getByTestId("article-header-share-copy-link")).toBeInTheDocument();
            expect(screen.getByTestId("article-header-share-channel-x")).toBeInTheDocument();

            fireEvent.keyDown(sheet, { key: "Escape" });
            expect(screen.queryByTestId("article-header-share-menu")).not.toBeInTheDocument();
        } finally {
            Object.defineProperty(window, "innerWidth", { value: originalInnerWidth, configurable: true });
            Object.defineProperty(window, "innerHeight", { value: originalInnerHeight, configurable: true });
        }
    });

    it("clamps the portaled desktop share popover inside viewport edges", () => {
        const originalInnerWidth = window.innerWidth;
        const originalInnerHeight = window.innerHeight;
        Object.defineProperty(window, "innerWidth", { value: 1280, configurable: true });
        Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
        Object.defineProperty(document.documentElement, "clientWidth", { value: 1280, configurable: true });
        try {
            render(
                <ArticleActionsBar
                    slug="concentric-reach-sync-architecture"
                    title="Concentric-Reach Sync"
                    summary="Four nested rings for local-first sync."
                />,
            );
            const shareTrigger = screen.getByTestId("article-header-share-trigger");
            vi.spyOn(shareTrigger, "getBoundingClientRect").mockReturnValue(new DOMRect(1180, 260, 88, 40));
            fireEvent.click(shareTrigger);

            const menu = screen.getByTestId("article-header-share-menu");
            expect(menu).toHaveAttribute("data-layout", "popover");
            const left = Number.parseFloat(menu.style.left);
            expect(left).toBeGreaterThanOrEqual(12);
            expect(left + 256).toBeLessThanOrEqual(1280 - 12);
        } finally {
            Object.defineProperty(window, "innerWidth", { value: originalInnerWidth, configurable: true });
            Object.defineProperty(window, "innerHeight", { value: originalInnerHeight, configurable: true });
        }
    });
});
