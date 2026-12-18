import { describe, expect, it, vi } from "vitest";
import { CommandBus, type CommandExecutionContext, createStudioCommandRegistry } from "./index";

function createMockContext(overrides: Partial<CommandExecutionContext> = {}): CommandExecutionContext {
    return {
        pathname: "/",
        origin: "https://mfmillersupply.com",
        navigate: vi.fn(),
        openExternal: vi.fn(),
        copyText: vi.fn().mockResolvedValue(undefined),
        setTheme: vi.fn(),
        toggleTheme: vi.fn().mockReturnValue("dark"),
        resetPreferences: vi.fn(),
        toggleBookmark: vi.fn().mockReturnValue(true),
        openCommandPalette: vi.fn(),
        openShortcutsDialog: vi.fn(),
        notify: vi.fn(),
        ...overrides,
    };
}

describe("@studio/commands", () => {
    it("registers canonical commands and exports deterministic capabilities", () => {
        const registry = createStudioCommandRegistry();
        const manifest = registry.exportCapabilities(
            "https://mfmillersupply.com",
            "2026-11-30T12:00:00.000Z",
        );

        expect(manifest.studio).toBe("M.F. Miller Supply Co.");
        expect(manifest.commands.length).toBeGreaterThanOrEqual(18);
        expect(manifest.commands.some((c) => c.id === "navigation.products")).toBe(true);
        expect(manifest.commands.some((c) => c.id === "navigation.press")).toBe(true);
        expect(manifest.commands.some((c) => c.id === "theme.toggle")).toBe(true);
        expect(manifest.commands.some((c) => c.id === "demo.export")).toBe(true);
    });

    it("rejects duplicate command registration", () => {
        const registry = createStudioCommandRegistry();
        expect(() =>
            registry.register({
                id: "navigation.home",
                label: "Duplicate",
                description: "Duplicate",
                category: "navigation",
                keywords: [],
                sideEffect: "navigate",
                execute: () => ({ ok: true, commandId: "navigation.home" }),
            }),
        ).toThrow(/Duplicate canonical command/);
    });

    it("enforces contextual availability for article and lab commands", async () => {
        const registry = createStudioCommandRegistry();
        const bus = new CommandBus(registry);

        const homeCtx = createMockContext();
        const unavailable = await bus.execute("article.bookmark", homeCtx);
        expect(unavailable.ok).toBe(false);
        expect(unavailable.errorCode).toBe("UNAVAILABLE");

        const articleCtx = createMockContext({ activeArticleSlug: "why-golf-averages-lie" });
        const ok = await bus.execute("article.bookmark", articleCtx);
        expect(ok.ok).toBe(true);
        expect(articleCtx.toggleBookmark).toHaveBeenCalledWith("why-golf-averages-lie");
    });

    it("validates typed Zod inputs before executing commands", async () => {
        const registry = createStudioCommandRegistry();
        const bus = new CommandBus(registry);
        const ctx = createMockContext();

        const bad = await bus.execute("theme.set", ctx, { theme: "neon-purple" });
        expect(bad.ok).toBe(false);
        expect(bad.errorCode).toBe("INVALID_INPUT");

        const good = await bus.execute("theme.set", ctx, { theme: "dark" });
        expect(good.ok).toBe(true);
        expect(ctx.setTheme).toHaveBeenCalledWith("dark");
    });

    it("fetches and copies canonical article Markdown via article.copy-markdown", async () => {
        const registry = createStudioCommandRegistry();
        const bus = new CommandBus(registry);

        const homeCtx = createMockContext();
        const unavailable = await bus.execute("article.copy-markdown", homeCtx);
        expect(unavailable.ok).toBe(false);
        expect(unavailable.errorCode).toBe("UNAVAILABLE");

        const fetchArticleMarkdown = vi.fn().mockResolvedValue("# Concentric-Reach Sync\n\nBody copy.");
        const articleCtx = createMockContext({
            activeArticleSlug: "concentric-reach-sync-architecture",
            fetchArticleMarkdown,
        });
        const ok = await bus.execute("article.copy-markdown", articleCtx);
        expect(ok.ok).toBe(true);
        expect(fetchArticleMarkdown).toHaveBeenCalledWith("concentric-reach-sync-architecture");
        expect(articleCtx.copyText).toHaveBeenCalledWith("# Concentric-Reach Sync\n\nBody copy.");
        expect(articleCtx.notify).toHaveBeenCalledWith("Copied article as Markdown.");
    });
});
