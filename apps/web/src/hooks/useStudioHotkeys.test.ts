import { createStudioCommandRegistry } from "@studio/commands";
import { describe, expect, it } from "vitest";
import { detectStudioShortcutConflicts, resolveCommandHotkey } from "./useStudioHotkeys";

describe("useStudioHotkeys helpers", () => {
    it("has zero default shortcut conflicts across the canonical command registry", () => {
        const commands = createStudioCommandRegistry().list();
        expect(detectStudioShortcutConflicts(commands, {})).toEqual([]);
    });

    it("detects conflicts when a user remaps two commands in the same scope to one key", () => {
        const commands = createStudioCommandRegistry().list();
        const conflicts = detectStudioShortcutConflicts(commands, {
            "navigation.products": "Alt+1",
        });
        expect(conflicts).toHaveLength(1);
        expect(conflicts[0]?.commandIds).toContain("navigation.home");
        expect(conflicts[0]?.commandIds).toContain("navigation.products");
    });

    it("resolves custom overrides ahead of defaults", () => {
        const cmd = createStudioCommandRegistry().get("theme.toggle");
        expect(cmd).toBeDefined();
        expect(resolveCommandHotkey(cmd!, { "theme.toggle": "Alt+T" })).toBe("Alt+T");
    });
});
