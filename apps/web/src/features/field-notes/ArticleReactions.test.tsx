import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticleReactions } from "./ArticleReactions";

function renderWithQuery(ui: React.ReactElement) {
    const client = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("ArticleReactions", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("loads reaction counts and toggles reactions optimistically via /api/reactions", async () => {
        const fetchMock = vi
            .spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "why-golf-averages-lie",
                        counts: { helpful: 4, insightful: 2, craft: 1, fire: 0 },
                        viewerReactions: ["insightful"],
                        storageConfigured: true,
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } },
                ),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "why-golf-averages-lie",
                        counts: { helpful: 5, insightful: 2, craft: 1, fire: 0 },
                        viewerReactions: ["insightful", "helpful"],
                        storageConfigured: true,
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } },
                ),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "why-golf-averages-lie",
                        counts: { helpful: 4, insightful: 2, craft: 1, fire: 0 },
                        viewerReactions: ["insightful"],
                        storageConfigured: true,
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } },
                ),
            );

        renderWithQuery(<ArticleReactions slug="why-golf-averages-lie" />);

        await waitFor(() => {
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("4");
        });
        expect(screen.getByTestId("reaction-btn-insightful")).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByTestId("reaction-btn-helpful")).toHaveAttribute("aria-pressed", "false");

        fireEvent.click(screen.getByTestId("reaction-btn-helpful"));

        await waitFor(() => {
            expect(screen.getByTestId("reaction-btn-helpful")).toHaveAttribute("aria-pressed", "true");
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("5");
        });

        expect(fetchMock).toHaveBeenNthCalledWith(
            2,
            "/api/reactions",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    slug: "why-golf-averages-lie",
                    reaction: "helpful",
                    action: "add",
                }),
            }),
        );

        fireEvent.click(screen.getByTestId("reaction-btn-helpful"));

        await waitFor(() => {
            expect(screen.getByTestId("reaction-btn-helpful")).toHaveAttribute("aria-pressed", "false");
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("4");
        });

        expect(fetchMock).toHaveBeenNthCalledWith(
            3,
            "/api/reactions",
            expect.objectContaining({
                method: "POST",
                body: JSON.stringify({
                    slug: "why-golf-averages-lie",
                    reaction: "helpful",
                    action: "remove",
                }),
            }),
        );
    });

    it("rolls back optimistic counts and displays an inline status note on error", async () => {
        vi.spyOn(globalThis, "fetch")
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: true,
                        slug: "why-golf-averages-lie",
                        counts: { helpful: 2, insightful: 0, craft: 0, fire: 0 },
                        viewerReactions: [],
                        storageConfigured: true,
                    }),
                    { status: 200, headers: { "Content-Type": "application/json" } },
                ),
            )
            .mockResolvedValueOnce(
                new Response(
                    JSON.stringify({
                        ok: false,
                        slug: "why-golf-averages-lie",
                        message: "Too many reactions from this network recently.",
                    }),
                    { status: 429, headers: { "Content-Type": "application/json" } },
                ),
            );

        renderWithQuery(<ArticleReactions slug="why-golf-averages-lie" />);

        await waitFor(() => {
            expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("2");
        });

        fireEvent.click(screen.getByTestId("reaction-btn-helpful"));

        await waitFor(() => {
            expect(screen.getByTestId("reaction-status-note")).toHaveTextContent(
                "Too many reactions from this network recently.",
            );
        });
        expect(screen.getByTestId("reaction-count-helpful")).toHaveTextContent("2");
        expect(screen.getByTestId("reaction-btn-helpful")).toHaveAttribute("aria-pressed", "false");
    });
});
