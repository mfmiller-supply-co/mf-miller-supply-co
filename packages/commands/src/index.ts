import {
    type CapabilityManifest,
    type CommandCapability,
    type CommandCategory,
    type CommandSideEffect,
    SCHEMA_VERSION,
} from "@studio/contracts";
import { z } from "zod";

export type ThemePreference = "light" | "dark" | "system";
export type ViewModePreference = "studio" | "catalog";
export type ShortcutScope = "global" | "navigation" | "article" | "lab";

export interface CommandExecutionContext {
    pathname: string;
    origin: string;
    navigate: (href: string) => void;
    openExternal: (url: string) => void;
    copyText: (text: string) => Promise<void>;
    fetchArticleMarkdown?: (slug: string) => Promise<string>;
    setTheme: (theme: ThemePreference) => void;
    toggleTheme: () => ThemePreference;
    setViewMode?: (mode: ViewModePreference) => void;
    toggleViewMode?: () => ViewModePreference;
    resetPreferences: () => void;
    toggleBookmark: (slug: string) => boolean;
    openCommandPalette: () => void;
    openShortcutsDialog: () => void;
    notify: (message: string) => void;
    activeArticleSlug?: string;
    activeDemoHandlers?: {
        reset: () => void;
        exportJson: () => void;
        applyOptimalAim?: () => void;
    };
}

export interface CommandResult<TData = undefined> {
    ok: boolean;
    commandId: string;
    message?: string;
    data?: TData;
    errorCode?: "NOT_FOUND" | "UNAVAILABLE" | "INVALID_INPUT" | "EXECUTION_ERROR";
}

export interface CommandDefinition<TInput = void, TData = undefined> {
    id: string;
    label: string;
    description: string;
    category: CommandCategory;
    keywords: string[];
    icon?: string;
    defaultShortcut?: string;
    shortcutScope?: ShortcutScope;
    sideEffect: CommandSideEffect;
    requiresConfirmation?: boolean;
    discoverable?: boolean;
    inputSchema?: z.ZodType<TInput>;
    isAvailable?: (ctx: CommandExecutionContext) => boolean;
    execute: (
        ctx: CommandExecutionContext,
        input: TInput,
    ) => Promise<CommandResult<TData>> | CommandResult<TData>;
}

export class CommandRegistry {
    private readonly commands = new Map<string, CommandDefinition<unknown, unknown>>();

    register<TInput, TData>(definition: CommandDefinition<TInput, TData>): this {
        if (this.commands.has(definition.id)) {
            throw new Error(`Duplicate canonical command registration: ${definition.id}`);
        }
        this.commands.set(definition.id, definition as CommandDefinition<unknown, unknown>);
        return this;
    }

    get(id: string): CommandDefinition<unknown, unknown> | undefined {
        return this.commands.get(id);
    }

    list(): CommandDefinition<unknown, unknown>[] {
        return Array.from(this.commands.values());
    }

    listAvailable(ctx: CommandExecutionContext): CommandDefinition<unknown, unknown>[] {
        return this.list().filter((cmd) => (cmd.isAvailable ? cmd.isAvailable(ctx) : true));
    }

    exportCapabilities(siteUrl: string, generatedAt: string): CapabilityManifest {
        const commands: CommandCapability[] = this.list()
            .filter((cmd) => cmd.discoverable !== false)
            .map((cmd) => ({
                id: cmd.id,
                label: cmd.label,
                description: cmd.description,
                category: cmd.category,
                keywords: cmd.keywords,
                defaultShortcut: cmd.defaultShortcut,
                shortcutScope: cmd.shortcutScope,
                sideEffect: cmd.sideEffect,
                requiresConfirmation: Boolean(cmd.requiresConfirmation),
                discoverable: cmd.discoverable !== false,
                hasInputSchema: Boolean(cmd.inputSchema),
            }))
            .sort((a, b) => a.id.localeCompare(b.id));

        return {
            schemaVersion: SCHEMA_VERSION,
            generatedAt,
            studio: "M.F. Miller Supply Co.",
            siteUrl,
            commands,
        };
    }
}

export class CommandBus {
    private readonly listeners = new Set<
        (event: { commandId: string; result: CommandResult<unknown> }) => void
    >();

    constructor(private readonly registry: CommandRegistry) {}

    subscribe(listener: (event: { commandId: string; result: CommandResult<unknown> }) => void): () => void {
        this.listeners.add(listener);
        return () => {
            this.listeners.delete(listener);
        };
    }

    async execute<TInput = void, TData = undefined>(
        commandId: string,
        ctx: CommandExecutionContext,
        rawInput?: TInput,
    ): Promise<CommandResult<TData>> {
        const command = this.registry.get(commandId);
        if (!command) {
            return {
                ok: false,
                commandId,
                errorCode: "NOT_FOUND",
                message: `Unknown command: ${commandId}`,
            };
        }

        if (command.isAvailable && !command.isAvailable(ctx)) {
            return {
                ok: false,
                commandId,
                errorCode: "UNAVAILABLE",
                message: `Command "${command.label}" is not available in this context.`,
            };
        }

        let validatedInput: unknown = rawInput;
        if (command.inputSchema) {
            const parsed = command.inputSchema.safeParse(rawInput);
            if (!parsed.success) {
                return {
                    ok: false,
                    commandId,
                    errorCode: "INVALID_INPUT",
                    message: parsed.error.issues.map((i) => i.message).join("; "),
                };
            }
            validatedInput = parsed.data;
        }

        try {
            const result = (await command.execute(ctx, validatedInput)) as CommandResult<TData>;
            for (const listener of this.listeners) {
                listener({ commandId, result: result as CommandResult<unknown> });
            }
            return result;
        } catch (error) {
            const message = error instanceof Error ? error.message : "Command execution failed.";
            const failure: CommandResult<TData> = {
                ok: false,
                commandId,
                errorCode: "EXECUTION_ERROR",
                message,
            };
            for (const listener of this.listeners) {
                listener({ commandId, result: failure as CommandResult<unknown> });
            }
            return failure;
        }
    }
}

const SlugInputSchema = z.object({
    slug: z.string().min(1),
});

const ExternalUrlInputSchema = z.object({
    url: z.string().url(),
});

const ThemeInputSchema = z.object({
    theme: z.enum(["light", "dark", "system"]),
});

export function createStudioCommandRegistry(): CommandRegistry {
    const registry = new CommandRegistry();

    const navCommands: Array<{
        id: string;
        label: string;
        description: string;
        href: string;
        keywords: string[];
        icon: string;
        shortcut?: string;
    }> = [
        {
            id: "navigation.home",
            label: "Go to Home",
            description: "Return to the M.F. Miller Supply Co. homepage",
            href: "/",
            keywords: ["home", "studio", "start", "index"],
            icon: "home",
            shortcut: "Alt+1",
        },
        {
            id: "navigation.products",
            label: "Go to Products",
            description: "Browse Homeberry, Dispersion, and Sentinel",
            href: "/products",
            keywords: ["products", "homeberry", "dispersion", "sentinel", "software"],
            icon: "boxes",
            shortcut: "Alt+2",
        },
        {
            id: "navigation.open-works",
            label: "Go to Open Works",
            description: "Inspect open-source libraries, specifications, and protocols",
            href: "/open-works",
            keywords: ["open source", "specifications", "mit", "libraries", "protocols"],
            icon: "code-2",
            shortcut: "Alt+3",
        },
        {
            id: "navigation.lab",
            label: "Go to Lab",
            description: "Explore interactive Rust/WASM computational demonstrations",
            href: "/lab",
            keywords: ["lab", "wasm", "rust", "experiments", "interactive", "demo"],
            icon: "flask-conical",
            shortcut: "Alt+4",
        },
        {
            id: "navigation.field-notes",
            label: "Go to Field Notes",
            description: "Read long-form essays and engineering notes",
            href: "/field-notes",
            keywords: ["writing", "articles", "essays", "field notes", "blog"],
            icon: "book-open",
            shortcut: "Alt+5",
        },
        {
            id: "navigation.changelog",
            label: "Go to Changelog",
            description: "Review cross-product releases and studio milestones",
            href: "/changelog",
            keywords: ["changelog", "releases", "milestones", "updates"],
            icon: "history",
            shortcut: "Alt+6",
        },
        {
            id: "navigation.principles",
            label: "Go to Principles",
            description: "Read the operating philosophy of M.F. Miller Supply Co.",
            href: "/principles",
            keywords: ["principles", "philosophy", "values", "local-first"],
            icon: "compass",
        },
        {
            id: "navigation.about",
            label: "Go to About",
            description: "Learn about the studio, founder, and Lehigh Valley roots",
            href: "/about",
            keywords: ["about", "founder", "matt miller", "lehigh valley", "company"],
            icon: "landmark",
        },
        {
            id: "navigation.now",
            label: "Go to Now (On the Bench)",
            description: "See what M.F. Miller Supply Co. is actively building right now",
            href: "/now",
            keywords: ["now", "bench", "current", "active", "status", "working on"],
            icon: "compass",
        },
        {
            id: "navigation.colophon",
            label: "Go to Colophon",
            description: "Inspect how this site is built: static export, Rust/WASM, and Agent-Ready Markdown",
            href: "/colophon",
            keywords: ["colophon", "stack", "architecture", "wasm", "fonts", "zero trackers"],
            icon: "code-2",
        },
        {
            id: "navigation.contact",
            label: "Go to Contact",
            description: "View direct contact details and verified public links",
            href: "/contact",
            keywords: ["contact", "email", "github", "links"],
            icon: "mail",
        },
        {
            id: "navigation.support",
            label: "Go to Support",
            description: "Product support for Homeberry, Dispersion, Sentinel, service status, and security",
            href: "/support",
            keywords: [
                "support",
                "help",
                "bug",
                "issues",
                "status",
                "security",
                "homeberry",
                "dispersion",
                "sentinel",
            ],
            icon: "mail",
        },
        {
            id: "navigation.press",
            label: "Go to Press & Media Kit",
            description:
                "Studio fact sheet, official boilerplate, founder bio, downloadable logos, and feeds",
            href: "/press",
            keywords: [
                "press",
                "media",
                "kit",
                "logos",
                "boilerplate",
                "bio",
                "assets",
                "brand",
                "rss",
                "feeds",
            ],
            icon: "file-text",
        },
    ];

    for (const item of navCommands) {
        registry.register({
            id: item.id,
            label: item.label,
            description: item.description,
            category: "navigation",
            keywords: item.keywords,
            icon: item.icon,
            defaultShortcut: item.shortcut,
            shortcutScope: item.shortcut ? "navigation" : undefined,
            sideEffect: "navigate",
            execute: (ctx) => {
                ctx.navigate(item.href);
                return { ok: true, commandId: item.id };
            },
        });
    }

    registry
        .register({
            id: "product.open",
            label: "Open Product Page",
            description: "Navigate to a product detail page by slug",
            category: "content",
            keywords: ["product", "open", "detail"],
            icon: "package",
            sideEffect: "navigate",
            inputSchema: SlugInputSchema,
            execute: (ctx, input) => {
                ctx.navigate(`/products/${input.slug}`);
                return { ok: true, commandId: "product.open" };
            },
        })
        .register({
            id: "product.visit-website",
            label: "Visit Product Website",
            description: "Open an external product website in a new browser tab",
            category: "content",
            keywords: ["website", "external", "visit"],
            icon: "external-link",
            sideEffect: "navigate",
            inputSchema: ExternalUrlInputSchema,
            execute: (ctx, input) => {
                ctx.openExternal(input.url);
                return { ok: true, commandId: "product.visit-website" };
            },
        })
        .register({
            id: "article.open",
            label: "Open Field Note",
            description: "Navigate to a Field Notes article by slug",
            category: "content",
            keywords: ["article", "read", "field note"],
            icon: "file-text",
            sideEffect: "navigate",
            inputSchema: SlugInputSchema,
            execute: (ctx, input) => {
                ctx.navigate(`/field-notes/${input.slug}`);
                return { ok: true, commandId: "article.open" };
            },
        })
        .register({
            id: "article.bookmark",
            label: "Bookmark Current Article",
            description: "Save or remove the current Field Note in local browser bookmarks",
            category: "content",
            keywords: ["bookmark", "save", "reading list", "article"],
            icon: "bookmark",
            defaultShortcut: "B",
            shortcutScope: "article",
            sideEffect: "preference",
            isAvailable: (ctx) => Boolean(ctx.activeArticleSlug),
            execute: (ctx) => {
                if (!ctx.activeArticleSlug) {
                    return { ok: false, commandId: "article.bookmark", errorCode: "UNAVAILABLE" };
                }
                const saved = ctx.toggleBookmark(ctx.activeArticleSlug);
                const message = saved
                    ? "Saved article to local bookmarks."
                    : "Removed article from bookmarks.";
                ctx.notify(message);
                return { ok: true, commandId: "article.bookmark", message, data: saved };
            },
        })
        .register({
            id: "article.copy-link",
            label: "Copy Article Link",
            description: "Copy the canonical URL of the current article to the clipboard",
            category: "content",
            keywords: ["copy", "link", "share", "url"],
            icon: "link",
            sideEffect: "clipboard",
            isAvailable: (ctx) => Boolean(ctx.activeArticleSlug),
            execute: async (ctx) => {
                const url = `${ctx.origin}${ctx.pathname}`;
                await ctx.copyText(url);
                ctx.notify("Copied article URL to clipboard.");
                return { ok: true, commandId: "article.copy-link", message: "Copied article URL." };
            },
        })
        .register({
            id: "article.copy-markdown",
            label: "Copy Article as Markdown",
            description: "Fetch and copy the canonical Markdown twin of the current article to the clipboard",
            category: "content",
            keywords: ["copy", "markdown", "md", "share", "agent", "llm", "article"],
            icon: "file-text",
            sideEffect: "clipboard",
            isAvailable: (ctx) => Boolean(ctx.activeArticleSlug),
            execute: async (ctx) => {
                if (!ctx.activeArticleSlug) {
                    return { ok: false, commandId: "article.copy-markdown", errorCode: "UNAVAILABLE" };
                }
                if (!ctx.fetchArticleMarkdown) {
                    return {
                        ok: false,
                        commandId: "article.copy-markdown",
                        errorCode: "UNAVAILABLE",
                        message: "Markdown copy is unavailable in this environment.",
                    };
                }
                const markdown = await ctx.fetchArticleMarkdown(ctx.activeArticleSlug);
                await ctx.copyText(markdown);
                ctx.notify("Copied article as Markdown.");
                return {
                    ok: true,
                    commandId: "article.copy-markdown",
                    message: "Copied article as Markdown.",
                };
            },
        })
        .register({
            id: "search.open",
            label: "Open Command Palette",
            description: "Search commands, products, articles, open works, and demonstrations",
            category: "system",
            keywords: ["search", "command palette", "find", "jump"],
            icon: "search",
            defaultShortcut: "Mod+K",
            shortcutScope: "global",
            sideEffect: "read",
            execute: (ctx) => {
                ctx.openCommandPalette();
                return { ok: true, commandId: "search.open" };
            },
        })
        .register({
            id: "shortcuts.open",
            label: "Keyboard Shortcuts",
            description: "View and customize keyboard shortcuts",
            category: "system",
            keywords: ["shortcuts", "hotkeys", "keyboard", "help"],
            icon: "keyboard",
            defaultShortcut: "Shift+/",
            shortcutScope: "global",
            sideEffect: "read",
            execute: (ctx) => {
                ctx.openShortcutsDialog();
                return { ok: true, commandId: "shortcuts.open" };
            },
        })
        .register({
            id: "theme.set",
            label: "Set Appearance Theme",
            description: "Switch between light, dark, or system appearance",
            category: "appearance",
            keywords: ["theme", "light", "dark", "system", "appearance"],
            icon: "palette",
            sideEffect: "preference",
            inputSchema: ThemeInputSchema,
            execute: (ctx, input) => {
                ctx.setTheme(input.theme);
                ctx.notify(`Appearance set to ${input.theme}.`);
                return { ok: true, commandId: "theme.set", data: input.theme };
            },
        })
        .register({
            id: "theme.toggle",
            label: "Toggle Light / Dark Appearance",
            description: "Switch immediately between warm paper light and dark workshop appearance",
            category: "appearance",
            keywords: ["theme", "dark mode", "light mode", "toggle"],
            icon: "sun-moon",
            defaultShortcut: "Mod+Shift+L",
            shortcutScope: "global",
            sideEffect: "preference",
            execute: (ctx) => {
                const next = ctx.toggleTheme();
                ctx.notify(`Switched appearance to ${next}.`);
                return { ok: true, commandId: "theme.toggle", data: next };
            },
        })
        .register({
            id: "view.toggle-catalog",
            label: "Toggle 1897 General Store Catalog",
            description:
                "Switch between the primary studio design and the 1897 Sears mail-order general store catalog edition",
            category: "appearance",
            keywords: [
                "sears",
                "catalog",
                "catalogue",
                "general store",
                "americana",
                "mail order",
                "vintage",
                "alt view",
            ],
            icon: "book-open",
            defaultShortcut: "Alt+G",
            shortcutScope: "global",
            sideEffect: "preference",
            execute: (ctx) => {
                const next = ctx.toggleViewMode ? ctx.toggleViewMode() : "studio";
                ctx.notify(
                    next === "catalog"
                        ? "Opened 1897 General Store Mail-Order Catalogue Edition."
                        : "Returned to primary M.F. Miller Supply Co. Studio view.",
                );
                return { ok: true, commandId: "view.toggle-catalog", data: next };
            },
        })
        .register({
            id: "preferences.reset",
            label: "Reset Local Preferences",
            description: "Restore theme, typography, motion, bookmarks, and shortcuts to defaults",
            category: "appearance",
            keywords: ["reset", "preferences", "defaults", "clear"],
            icon: "rotate-ccw",
            sideEffect: "preference",
            requiresConfirmation: true,
            execute: (ctx) => {
                ctx.resetPreferences();
                ctx.notify("Local studio preferences restored to defaults.");
                return { ok: true, commandId: "preferences.reset" };
            },
        })
        .register({
            id: "demo.open",
            label: "Open Shot Dispersion Explorer",
            description: "Launch the interactive Rust/WASM bivariate shot dispersion lab",
            category: "lab",
            keywords: ["demo", "shot dispersion", "golf", "wasm", "rust", "lab"],
            icon: "target",
            sideEffect: "navigate",
            execute: (ctx) => {
                ctx.navigate("/lab/shot-dispersion-explorer");
                return { ok: true, commandId: "demo.open" };
            },
        })
        .register({
            id: "demo.reset",
            label: "Reset Active Demonstration",
            description: "Restore the active Lab demonstration parameters to their default baseline",
            category: "lab",
            keywords: ["reset", "demo", "lab", "defaults"],
            icon: "rotate-ccw",
            defaultShortcut: "Alt+R",
            shortcutScope: "lab",
            sideEffect: "preference",
            isAvailable: (ctx) => Boolean(ctx.activeDemoHandlers),
            execute: (ctx) => {
                if (!ctx.activeDemoHandlers) {
                    return { ok: false, commandId: "demo.reset", errorCode: "UNAVAILABLE" };
                }
                ctx.activeDemoHandlers.reset();
                ctx.notify("Demonstration parameters reset.");
                return { ok: true, commandId: "demo.reset" };
            },
        })
        .register({
            id: "demo.export",
            label: "Export Demonstration Results (JSON)",
            description: "Download the current demonstration scenario inputs and Rust/WASM outputs",
            category: "lab",
            keywords: ["export", "download", "json", "demo", "lab"],
            icon: "download",
            defaultShortcut: "Alt+E",
            shortcutScope: "lab",
            sideEffect: "export",
            isAvailable: (ctx) => Boolean(ctx.activeDemoHandlers),
            execute: (ctx) => {
                if (!ctx.activeDemoHandlers) {
                    return { ok: false, commandId: "demo.export", errorCode: "UNAVAILABLE" };
                }
                ctx.activeDemoHandlers.exportJson();
                ctx.notify("Exported demonstration results as JSON.");
                return { ok: true, commandId: "demo.export" };
            },
        })
        .register({
            id: "system.copy-page-url",
            label: "Copy Current Page URL",
            description: "Copy the canonical URL of the current page to the clipboard",
            category: "system",
            keywords: ["copy", "url", "link", "share"],
            icon: "copy",
            sideEffect: "clipboard",
            execute: async (ctx) => {
                const url = `${ctx.origin}${ctx.pathname}`;
                await ctx.copyText(url);
                ctx.notify("Copied page URL to clipboard.");
                return { ok: true, commandId: "system.copy-page-url" };
            },
        });

    return registry;
}
