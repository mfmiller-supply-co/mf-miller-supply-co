import { createStudioCommandRegistry } from "@studio/commands";
import { describe, expect, it, vi } from "vitest";
import {
    buildWebMcpTools,
    type NavigatorModelContext,
    registerStudioWebMcp,
    toWebMcpToolName,
    type WebMcpToolDefinition,
} from "./webmcp";

describe("WebMCP adapter over @studio/commands", () => {
    it("derives valid tool definitions and schemas directly from CommandRegistry", () => {
        const registry = createStudioCommandRegistry();
        const execute = vi.fn(async (commandId: string) => ({ ok: true, commandId }));
        const tools = buildWebMcpTools(registry, execute);

        expect(tools.length).toBeGreaterThan(10);
        expect(toWebMcpToolName("navigation.open-works")).toBe("studio_navigation_open_works");

        const productOpen = tools.find((t) => t.name === "studio_product_open");
        expect(productOpen).toBeDefined();
        expect(productOpen?.inputSchema).toMatchObject({
            type: "object",
            required: ["slug"],
        });

        const themeSet = tools.find((t) => t.name === "studio_theme_set");
        expect(themeSet?.inputSchema).toMatchObject({
            type: "object",
            properties: {
                theme: { enum: ["light", "dark", "system"] },
            },
            required: ["theme"],
        });
    });

    it("registers tools with navigator.modelContext.registerTool, executes via bus, and cleans up", async () => {
        const registry = createStudioCommandRegistry();
        const registered = new Map<string, WebMcpToolDefinition>();
        const unregisterTool = vi.fn((name: string) => {
            registered.delete(name);
        });
        const mockContext: NavigatorModelContext = {
            registerTool: vi.fn((tool) => {
                registered.set(tool.name, tool);
            }),
            unregisterTool,
        };

        const executeSpy = vi.fn(async (commandId: string, input?: unknown) => ({
            ok: true,
            commandId,
            data: input,
        }));

        const cleanup = registerStudioWebMcp(
            mockContext,
            registry,
            async <TInput = unknown, TData = unknown>(commandId: string, input?: TInput) =>
                (await executeSpy(commandId, input)) as {
                    ok: boolean;
                    commandId: string;
                    data?: TData;
                },
        );
        expect(registered.size).toBeGreaterThan(10);

        const navProducts = registered.get("studio_navigation_products");
        expect(navProducts).toBeDefined();
        const response = await navProducts?.execute({});
        expect(response?.isError).toBe(false);
        expect(executeSpy).toHaveBeenCalledWith("navigation.products", {});

        cleanup();
        expect(unregisterTool).toHaveBeenCalled();
        expect(registered.size).toBe(0);
    });

    it("supports provideContext/clearContext fallback and safely no-ops when absent", () => {
        const registry = createStudioCommandRegistry();
        const execute = vi.fn(async (commandId: string) => ({ ok: true, commandId }));

        expect(() => registerStudioWebMcp(undefined, registry, execute)()).not.toThrow();

        const provideContext = vi.fn();
        const clearContext = vi.fn();
        const cleanup = registerStudioWebMcp({ provideContext, clearContext }, registry, execute);

        expect(provideContext).toHaveBeenCalledTimes(1);
        cleanup();
        expect(clearContext).toHaveBeenCalledTimes(1);
    });
});
