import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

vi.mock("next/navigation", () => ({
    usePathname: () => "/field-notes/concentric-reach-sync-architecture",
}));

vi.mock("@/providers/AppProviders", () => ({
    useStudioCommands: () => ({
        executeCommand: vi.fn().mockResolvedValue({ ok: true }),
    }),
}));

describe("MobileBottomNav Safari-style scroll visibility", () => {
    const originalScrollHeight = Object.getOwnPropertyDescriptor(document.documentElement, "scrollHeight");
    const originalInnerHeight = window.innerHeight;
    const originalScrollY = window.scrollY;

    beforeEach(() => {
        Object.defineProperty(document.documentElement, "scrollHeight", {
            value: 2400,
            configurable: true,
        });
        Object.defineProperty(window, "innerHeight", { value: 800, configurable: true });
        Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
        vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
            cb(0);
            return 1;
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
        if (originalScrollHeight) {
            Object.defineProperty(document.documentElement, "scrollHeight", originalScrollHeight);
        }
        Object.defineProperty(window, "innerHeight", { value: originalInnerHeight, configurable: true });
        Object.defineProperty(window, "scrollY", { value: originalScrollY, configurable: true });
        delete document.documentElement.dataset.mobileNavHidden;
    });

    it("hides when scrolling down, reveals on scroll back up, and reveals near page bottom", async () => {
        render(<MobileBottomNav />);

        const nav = screen.getByTestId("mobile-bottom-nav");
        expect(nav).toHaveAttribute("data-scroll-hidden", "false");
        expect(document.documentElement.dataset.mobileNavHidden).toBe("false");

        // Scroll down past threshold
        Object.defineProperty(window, "scrollY", { value: 240, configurable: true });
        fireEvent.scroll(window);

        await waitFor(() => {
            expect(nav).toHaveAttribute("data-scroll-hidden", "true");
            expect(document.documentElement.dataset.mobileNavHidden).toBe("true");
        });

        // Scroll back up slightly -> immediately reveals
        Object.defineProperty(window, "scrollY", { value: 210, configurable: true });
        fireEvent.scroll(window);

        await waitFor(() => {
            expect(nav).toHaveAttribute("data-scroll-hidden", "false");
            expect(document.documentElement.dataset.mobileNavHidden).toBe("false");
        });

        // Scroll down again -> hides
        Object.defineProperty(window, "scrollY", { value: 600, configurable: true });
        fireEvent.scroll(window);
        await waitFor(() => {
            expect(nav).toHaveAttribute("data-scroll-hidden", "true");
        });

        // Reach near bottom of page -> gracefully reappears
        Object.defineProperty(window, "scrollY", { value: 1580, configurable: true });
        fireEvent.scroll(window);
        await waitFor(() => {
            expect(nav).toHaveAttribute("data-scroll-hidden", "false");
        });
    });
});
