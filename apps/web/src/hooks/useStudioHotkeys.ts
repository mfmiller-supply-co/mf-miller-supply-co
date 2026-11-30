"use client";

import type { CommandDefinition, ShortcutScope } from "@studio/commands";
import { formatForDisplay, type Hotkey, useHotkey, useHotkeyRecorder } from "@tanstack/react-hotkeys";

export type StudioHotkey = Hotkey;

export interface ShortcutConflict {
    hotkey: string;
    scope: ShortcutScope;
    commandIds: string[];
}

export function resolveCommandHotkey(
    command: Pick<CommandDefinition<unknown, unknown>, "id" | "defaultShortcut">,
    overrides: Record<string, string>,
): Hotkey | null {
    const custom = overrides[command.id];
    if (custom) {
        return custom as Hotkey;
    }
    return command.defaultShortcut ? (command.defaultShortcut as Hotkey) : null;
}

export function formatShortcutLabel(hotkey: string | undefined): string {
    if (!hotkey) {
        return "";
    }
    try {
        return formatForDisplay(hotkey as Hotkey);
    } catch {
        return hotkey;
    }
}

export function detectStudioShortcutConflicts(
    commands: readonly CommandDefinition<unknown, unknown>[],
    overrides: Record<string, string>,
): ShortcutConflict[] {
    const byScopeAndKey = new Map<string, { scope: ShortcutScope; hotkey: string; ids: string[] }>();

    for (const cmd of commands) {
        const key = resolveCommandHotkey(cmd, overrides);
        if (!key) {
            continue;
        }
        const scope: ShortcutScope = cmd.shortcutScope ?? "global";
        const normalized = String(key).toUpperCase();
        const bucketKey = `${scope}:${normalized}`;
        const existing = byScopeAndKey.get(bucketKey);
        if (existing) {
            existing.ids.push(cmd.id);
        } else {
            byScopeAndKey.set(bucketKey, { scope, hotkey: String(key), ids: [cmd.id] });
        }
    }

    const conflicts: ShortcutConflict[] = [];
    for (const entry of byScopeAndKey.values()) {
        if (entry.ids.length > 1) {
            conflicts.push({
                hotkey: entry.hotkey,
                scope: entry.scope,
                commandIds: entry.ids,
            });
        }
    }
    return conflicts;
}

/**
 * Adapter around TanStack Hotkeys isolating library API surface from application code.
 * Respects modal focus isolation and ignores text inputs unless `allowInInputs` is enabled.
 */
export function useStudioHotkey(
    hotkey: Hotkey | null,
    handler: () => void,
    options: { enabled?: boolean; allowInInputs?: boolean } = {},
): void {
    const enabled = Boolean(hotkey) && (options.enabled ?? true);
    useHotkey(
        (hotkey ?? "Mod+Shift+Alt+F12") as Hotkey,
        () => {
            if (!enabled) {
                return;
            }
            handler();
        },
        {
            enabled,
            preventDefault: true,
            ignoreInputs: !options.allowInInputs,
        },
    );
}

export { useHotkeyRecorder };
