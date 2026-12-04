"use client";

import type { ThemePreference, ViewModePreference } from "@studio/commands";
import type { ShotDispersionInput } from "@studio/contracts";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ReadingWidthPreference = "standard" | "wide";
export type FontScalePreference = "default" | "comfortable" | "large";
export type ReducedMotionPreference = "system" | "reduce";

export const PREFERENCES_STORAGE_KEY = "mf-miller-supply.preferences";
export const PREFERENCES_SCHEMA_VERSION = 1;

export interface PersistedPreferences {
    theme: ThemePreference;
    viewMode: ViewModePreference;
    readingWidth: ReadingWidthPreference;
    fontScale: FontScalePreference;
    reducedMotion: ReducedMotionPreference;
    recentCommandIds: string[];
    bookmarkedArticleSlugs: string[];
    shortcutOverrides: Record<string, string>;
    labPreset: ShotDispersionInput["preset"];
}

export interface PreferencesState extends PersistedPreferences {
    hasHydrated: boolean;
    setHasHydrated: (hydrated: boolean) => void;
    setTheme: (theme: ThemePreference) => void;
    toggleTheme: () => ThemePreference;
    setViewMode: (mode: ViewModePreference) => void;
    toggleViewMode: () => ViewModePreference;
    setReadingWidth: (width: ReadingWidthPreference) => void;
    setFontScale: (scale: FontScalePreference) => void;
    setReducedMotion: (motion: ReducedMotionPreference) => void;
    recordCommandUse: (commandId: string) => void;
    toggleBookmark: (slug: string) => boolean;
    setShortcutOverride: (commandId: string, hotkey: string | null) => void;
    setLabPreset: (preset: ShotDispersionInput["preset"]) => void;
    resetAll: () => void;
}

export const DEFAULT_PREFERENCES: PersistedPreferences = {
    theme: "dark",
    viewMode: "studio",
    readingWidth: "standard",
    fontScale: "default",
    reducedMotion: "system",
    recentCommandIds: [],
    bookmarkedArticleSlugs: [],
    shortcutOverrides: {},
    labPreset: "water_right_bunker_left",
};

export function resolveEffectiveTheme(preference: ThemePreference): "light" | "dark" {
    if (preference === "light" || preference === "dark") {
        return preference;
    }
    if (
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches
    ) {
        return "dark";
    }
    return "light";
}

export function migratePersistedPreferences(persistedState: unknown, version: number): PersistedPreferences {
    const raw =
        persistedState && typeof persistedState === "object"
            ? (persistedState as Partial<PersistedPreferences>)
            : {};

    if (version === 0 || version === PREFERENCES_SCHEMA_VERSION) {
        return {
            theme:
                raw.theme === "light" || raw.theme === "dark" || raw.theme === "system"
                    ? raw.theme
                    : "system",
            viewMode: raw.viewMode === "catalog" ? "catalog" : "studio",
            readingWidth: raw.readingWidth === "wide" ? "wide" : "standard",
            fontScale:
                raw.fontScale === "comfortable" || raw.fontScale === "large" ? raw.fontScale : "default",
            reducedMotion: raw.reducedMotion === "reduce" ? "reduce" : "system",
            recentCommandIds: Array.isArray(raw.recentCommandIds)
                ? raw.recentCommandIds.filter((item): item is string => typeof item === "string").slice(0, 8)
                : [],
            bookmarkedArticleSlugs: Array.isArray(raw.bookmarkedArticleSlugs)
                ? raw.bookmarkedArticleSlugs.filter((item): item is string => typeof item === "string")
                : [],
            shortcutOverrides:
                raw.shortcutOverrides && typeof raw.shortcutOverrides === "object"
                    ? Object.fromEntries(
                          Object.entries(raw.shortcutOverrides).filter(
                              (entry): entry is [string, string] => typeof entry[1] === "string",
                          ),
                      )
                    : {},
            labPreset:
                raw.labPreset === "water_right_bunker_left" ||
                raw.labPreset === "peninsula_green" ||
                raw.labPreset === "forced_carry" ||
                raw.labPreset === "open_green"
                    ? raw.labPreset
                    : "water_right_bunker_left",
        };
    }

    return { ...DEFAULT_PREFERENCES };
}

export const usePreferencesStore = create<PreferencesState>()(
    persist(
        (set, get) => ({
            ...DEFAULT_PREFERENCES,
            hasHydrated: false,
            setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
            setTheme: (theme) => set({ theme }),
            toggleTheme: () => {
                const currentEffective = resolveEffectiveTheme(get().theme);
                const next: ThemePreference = currentEffective === "dark" ? "light" : "dark";
                set({ theme: next });
                return next;
            },
            setViewMode: (viewMode) => set({ viewMode }),
            toggleViewMode: () => {
                const next: ViewModePreference = get().viewMode === "catalog" ? "studio" : "catalog";
                set({ viewMode: next });
                return next;
            },
            setReadingWidth: (readingWidth) => set({ readingWidth }),
            setFontScale: (fontScale) => set({ fontScale }),
            setReducedMotion: (reducedMotion) => set({ reducedMotion }),
            recordCommandUse: (commandId) =>
                set((state) => ({
                    recentCommandIds: [
                        commandId,
                        ...state.recentCommandIds.filter((id) => id !== commandId),
                    ].slice(0, 6),
                })),
            toggleBookmark: (slug) => {
                const existing = get().bookmarkedArticleSlugs;
                const isSaved = existing.includes(slug);
                set({
                    bookmarkedArticleSlugs: isSaved
                        ? existing.filter((item) => item !== slug)
                        : [...existing, slug],
                });
                return !isSaved;
            },
            setShortcutOverride: (commandId, hotkey) =>
                set((state) => {
                    const next = { ...state.shortcutOverrides };
                    if (!hotkey) {
                        delete next[commandId];
                    } else {
                        next[commandId] = hotkey;
                    }
                    return { shortcutOverrides: next };
                }),
            setLabPreset: (labPreset) => set({ labPreset }),
            resetAll: () => set({ ...DEFAULT_PREFERENCES }),
        }),
        {
            name: PREFERENCES_STORAGE_KEY,
            version: PREFERENCES_SCHEMA_VERSION,
            storage: createJSONStorage(() => localStorage),
            migrate: migratePersistedPreferences,
            partialize: (state): PersistedPreferences => ({
                theme: state.theme,
                viewMode: state.viewMode,
                readingWidth: state.readingWidth,
                fontScale: state.fontScale,
                reducedMotion: state.reducedMotion,
                recentCommandIds: state.recentCommandIds,
                bookmarkedArticleSlugs: state.bookmarkedArticleSlugs,
                shortcutOverrides: state.shortcutOverrides,
                labPreset: state.labPreset,
            }),
            onRehydrateStorage: () => (state) => {
                state?.setHasHydrated(true);
            },
        },
    ),
);
