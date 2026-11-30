import { beforeEach, describe, expect, it } from "vitest";
import { DEFAULT_PREFERENCES, migratePersistedPreferences, usePreferencesStore } from "./preferences-store";

describe("preferences-store", () => {
    beforeEach(() => {
        localStorage.clear();
        usePreferencesStore.getState().resetAll();
    });

    it("migrates legacy or malformed persisted payloads safely", () => {
        const migrated = migratePersistedPreferences(
            {
                theme: "dark",
                readingWidth: "wide",
                fontScale: "invalid-scale",
                bookmarkedArticleSlugs: ["why-golf-averages-lie", 42],
                labPreset: "forced_carry",
            },
            0,
        );
        expect(migrated.theme).toBe("dark");
        expect(migrated.readingWidth).toBe("wide");
        expect(migrated.fontScale).toBe("default");
        expect(migrated.bookmarkedArticleSlugs).toEqual(["why-golf-averages-lie"]);
        expect(migrated.labPreset).toBe("forced_carry");
    });

    it("toggles bookmarks, caps recent commands, and resets cleanly", () => {
        const store = usePreferencesStore.getState();
        expect(store.toggleBookmark("why-golf-averages-lie")).toBe(true);
        expect(usePreferencesStore.getState().bookmarkedArticleSlugs).toEqual(["why-golf-averages-lie"]);
        expect(store.toggleBookmark("why-golf-averages-lie")).toBe(false);
        expect(usePreferencesStore.getState().bookmarkedArticleSlugs).toEqual([]);

        for (let i = 0; i < 10; i += 1) {
            usePreferencesStore.getState().recordCommandUse(`cmd.${i}`);
        }
        expect(usePreferencesStore.getState().recentCommandIds).toHaveLength(6);
        expect(usePreferencesStore.getState().recentCommandIds[0]).toBe("cmd.9");

        usePreferencesStore.getState().resetAll();
        expect(usePreferencesStore.getState().theme).toBe(DEFAULT_PREFERENCES.theme);
        expect(usePreferencesStore.getState().recentCommandIds).toEqual([]);
    });
});
