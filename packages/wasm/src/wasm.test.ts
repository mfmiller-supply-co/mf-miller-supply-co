import { SyncPresetSchema } from "@studio/contracts";
import { describe, expect, it } from "vitest";
import {
    DEFAULT_LOCAL_SYNC_PRESET,
    DEFAULT_SHOT_DISPERSION_INPUT,
    parseShotDispersionParams,
    serializeShotDispersionParams,
} from "./index";

describe("@studio/wasm parameter serialization", () => {
    it("round-trips scenario inputs cleanly through URLSearchParams", () => {
        const input = {
            ...DEFAULT_SHOT_DISPERSION_INPUT,
            aimLateralYards: -8,
            correlation: -0.4,
            preset: "peninsula_green" as const,
            sampleCount: 400,
        };
        const params = serializeShotDispersionParams(input);
        const restored = parseShotDispersionParams(params);
        expect(restored).toEqual(input);
    });

    it("clamps out-of-range query values and falls back on invalid presets", () => {
        const params = new URLSearchParams("carry=999&rho=-5&preset=invalid_hole&n=99999");
        const parsed = parseShotDispersionParams(params);
        expect(parsed.expectedCarryYards).toBe(300);
        expect(parsed.correlation).toBe(-0.85);
        expect(parsed.preset).toBe(DEFAULT_SHOT_DISPERSION_INPUT.preset);
        expect(parsed.sampleCount).toBe(1200);
    });

    it("validates the default local-first sync preset against contracts", () => {
        expect(SyncPresetSchema.parse(DEFAULT_LOCAL_SYNC_PRESET)).toBe("concurrent_same_block_conflict");
    });
});
