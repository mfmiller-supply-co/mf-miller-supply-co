import type { CommandDefinition, CommandRegistry, CommandResult } from "@studio/commands";

export interface WebMcpToolAnnotations {
    readOnlyHint?: boolean;
    idempotentHint?: boolean;
    destructiveHint?: boolean;
}

export interface WebMcpToolDefinition {
    name: string;
    description: string;
    inputSchema: Record<string, unknown>;
    annotations?: WebMcpToolAnnotations;
    execute: (input: Record<string, unknown> | undefined) => Promise<{
        content: Array<{ type: "text"; text: string }>;
        isError?: boolean;
    }>;
}

export interface NavigatorModelContext {
    registerTool?: (tool: WebMcpToolDefinition, options?: { signal?: AbortSignal }) => void;
    unregisterTool?: (name: string) => void;
    provideContext?: (options: { tools: WebMcpToolDefinition[] }) => void;
    clearContext?: () => void;
}

declare global {
    interface Navigator {
        modelContext?: NavigatorModelContext;
    }
}

const INPUT_SCHEMAS_BY_COMMAND_ID: Record<string, Record<string, unknown>> = {
    "product.open": {
        type: "object",
        properties: {
            slug: {
                type: "string",
                description: "Published product slug (e.g. homeberry, dispersion, sentinel).",
            },
        },
        required: ["slug"],
        additionalProperties: false,
    },
    "product.visit-website": {
        type: "object",
        properties: {
            url: {
                type: "string",
                format: "uri",
                description: "Verified external product URL to open in a new tab.",
            },
        },
        required: ["url"],
        additionalProperties: false,
    },
    "article.open": {
        type: "object",
        properties: {
            slug: {
                type: "string",
                description: "Published Field Notes article slug.",
            },
        },
        required: ["slug"],
        additionalProperties: false,
    },
    "theme.set": {
        type: "object",
        properties: {
            theme: {
                type: "string",
                enum: ["light", "dark", "system"],
                description: "Studio color appearance preference.",
            },
        },
        required: ["theme"],
        additionalProperties: false,
    },
};

const EMPTY_INPUT_SCHEMA: Record<string, unknown> = {
    type: "object",
    properties: {},
    additionalProperties: false,
};

export function toWebMcpToolName(commandId: string): string {
    return `studio_${commandId.replace(/[^a-zA-Z0-9_]/g, "_")}`;
}

export function buildWebMcpTools(
    registry: CommandRegistry,
    executeCommand: <TInput = unknown, TData = unknown>(
        commandId: string,
        input?: TInput,
    ) => Promise<CommandResult<TData>>,
): WebMcpToolDefinition[] {
    return registry
        .list()
        .filter((cmd: CommandDefinition<unknown, unknown>) => cmd.discoverable !== false)
        .map((cmd) => {
            const inputSchema = INPUT_SCHEMAS_BY_COMMAND_ID[cmd.id] ?? EMPTY_INPUT_SCHEMA;
            return {
                name: toWebMcpToolName(cmd.id),
                description: `${cmd.label} — ${cmd.description}`,
                inputSchema,
                annotations: {
                    readOnlyHint: cmd.sideEffect === "read" || cmd.sideEffect === "navigate",
                    idempotentHint: cmd.sideEffect !== "clipboard" && cmd.sideEffect !== "export",
                    destructiveHint: Boolean(cmd.requiresConfirmation),
                },
                execute: async (input) => {
                    const result = await executeCommand(cmd.id, input);
                    return {
                        content: [
                            {
                                type: "text" as const,
                                text: JSON.stringify(result),
                            },
                        ],
                        isError: !result.ok,
                    };
                },
            };
        });
}

/**
 * Registers M.F. Miller Supply Co.'s canonical `@studio/commands` registry
 * with WebMCP (`navigator.modelContext`) when supported by the host browser.
 * Safely no-ops in browsers that do not implement WebMCP.
 */
export function registerStudioWebMcp(
    modelContext: NavigatorModelContext | undefined,
    registry: CommandRegistry,
    executeCommand: <TInput = unknown, TData = unknown>(
        commandId: string,
        input?: TInput,
    ) => Promise<CommandResult<TData>>,
): () => void {
    if (!modelContext) {
        return () => {};
    }

    const tools = buildWebMcpTools(registry, executeCommand);

    if (typeof modelContext.registerTool === "function") {
        const controller = new AbortController();
        const registeredNames: string[] = [];

        for (const tool of tools) {
            try {
                modelContext.registerTool(tool, { signal: controller.signal });
                registeredNames.push(tool.name);
            } catch {
                // Ignore duplicate or unsupported tool registration errors from experimental runtimes.
            }
        }

        return () => {
            controller.abort();
            if (typeof modelContext.unregisterTool === "function") {
                for (const name of registeredNames) {
                    try {
                        modelContext.unregisterTool(name);
                    } catch {
                        // Ignore cleanup errors if signal already unregistered the tool.
                    }
                }
            }
        };
    }

    if (typeof modelContext.provideContext === "function") {
        try {
            modelContext.provideContext({ tools });
        } catch {
            return () => {};
        }

        return () => {
            try {
                modelContext.clearContext?.();
            } catch {
                // Ignore cleanup errors from experimental runtimes.
            }
        };
    }

    return () => {};
}
