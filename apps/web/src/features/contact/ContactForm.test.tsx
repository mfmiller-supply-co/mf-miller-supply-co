import "@testing-library/jest-dom/vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "./ContactForm";

function renderWithQuery(ui: React.ReactElement) {
    const client = new QueryClient({
        defaultOptions: { mutations: { retry: false } },
    });
    return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("ContactForm (TanStack Form + Cloudflare API)", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("surfaces inline validation errors when required fields are invalid", async () => {
        renderWithQuery(<ContactForm directEmail="hello@mfmillersupplyco.com" />);

        fireEvent.click(screen.getByTestId("contact-submit-btn"));

        await waitFor(() => {
            expect(screen.getByText(/Please enter your name/i)).toBeInTheDocument();
            expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
            expect(screen.getByText(/Please include a short note/i)).toBeInTheDocument();
        });
    });

    it("submits validated correspondence to /api/contact and renders a receipt", async () => {
        const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
            new Response(
                JSON.stringify({
                    ok: true,
                    id: "msg_abcdef1234567890",
                    receivedAt: "2026-11-30T16:30:00.000Z",
                    message: "Message received. Matt will reply directly by email.",
                }),
                { status: 201, headers: { "Content-Type": "application/json" } },
            ),
        );

        renderWithQuery(<ContactForm directEmail="hello@mfmillersupplyco.com" />);

        fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Jane Doe" } });
        fireEvent.change(screen.getByLabelText("Reply Email"), {
            target: { value: "jane@example.com" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Dispersion" }));
        fireEvent.change(screen.getByLabelText("Message"), {
            target: { value: "Checking in on the Course Atlas v2 schema." },
        });

        fireEvent.click(screen.getByTestId("contact-submit-btn"));

        await waitFor(() => {
            expect(screen.getByTestId("contact-receipt")).toBeInTheDocument();
        });

        expect(screen.getByText("msg_abcdef1234567890")).toBeInTheDocument();
        expect(fetchMock).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST" }));
    });
});
