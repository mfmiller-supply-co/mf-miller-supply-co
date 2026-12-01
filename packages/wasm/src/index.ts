import type {
    ClubComparisonRow,
    ClubOption,
    LocalSyncAction,
    LocalSyncState,
    ShotDispersionInput,
    ShotDispersionOutput,
    SyncPreset,
} from "@studio/contracts";
import { STUDIO_WASM_BUILD_ID } from "./wasm-build-id";

export { STUDIO_WASM_BUILD_ID };

export const DEFAULT_LOCAL_SYNC_PRESET: SyncPreset = "concurrent_same_block_conflict";

export const DEFAULT_SHOT_DISPERSION_INPUT: ShotDispersionInput = {
    expectedCarryYards: 162,
    targetDistanceYards: 160,
    longitudinalSdYards: 8.5,
    lateralSdYards: 10.5,
    correlation: -0.25,
    aimLateralYards: 0,
    aimAngleDeg: 0,
    greenWidthYards: 26,
    greenDepthYards: 28,
    preset: "water_right_bunker_left",
    sampleCount: 250,
    seed: 20261130,
};

export const STANDARD_CLUB_BAG: ClubOption[] = [
    {
        id: "5i",
        name: "5 Iron",
        carryYards: 186,
        longitudinalSdYards: 10.5,
        lateralSdYards: 12.8,
    },
    {
        id: "6i",
        name: "6 Iron",
        carryYards: 174,
        longitudinalSdYards: 9.5,
        lateralSdYards: 11.4,
    },
    {
        id: "7i",
        name: "7 Iron",
        carryYards: 162,
        longitudinalSdYards: 8.5,
        lateralSdYards: 10.5,
    },
    {
        id: "8i",
        name: "8 Iron",
        carryYards: 149,
        longitudinalSdYards: 7.4,
        lateralSdYards: 9.2,
    },
    {
        id: "9i",
        name: "9 Iron",
        carryYards: 136,
        longitudinalSdYards: 6.5,
        lateralSdYards: 8.1,
    },
    {
        id: "pw",
        name: "Pitching Wedge",
        carryYards: 123,
        longitudinalSdYards: 5.8,
        lateralSdYards: 7.2,
    },
];

interface StudioWasmModule {
    default: (moduleOrPath?: string | URL) => Promise<unknown>;
    studio_wasm_version: () => string;
    evaluate_shot_dispersion_json: (inputJson: string) => string;
    compare_clubs_json: (inputJson: string, clubsJson: string) => string;
    build_local_sync_preset_json: (presetJson: string) => string;
    apply_local_sync_action_json: (stateJson: string, actionJson: string) => string;
}

export interface StudioWasmRuntime {
    version: string;
    runtime: "rust-wasm-worker" | "rust-wasm-main";
    evaluateShotDispersion: (input: ShotDispersionInput) => Promise<ShotDispersionOutput>;
    compareClubs: (input: ShotDispersionInput, clubs: ClubOption[]) => Promise<ClubComparisonRow[]>;
    buildLocalSyncPreset: (preset: SyncPreset) => Promise<LocalSyncState>;
    applyLocalSyncAction: (state: LocalSyncState, action: LocalSyncAction) => Promise<LocalSyncState>;
    dispose: () => void;
}

let cachedMainThreadModule: Promise<StudioWasmModule> | null = null;

async function loadMainThreadWasmModule(basePath = "/wasm"): Promise<StudioWasmModule> {
    if (!cachedMainThreadModule) {
        cachedMainThreadModule = (async () => {
            const v = STUDIO_WASM_BUILD_ID;
            const jsUrl = `${basePath}/studio_wasm.js?v=${v}`;
            const wasmUrl = `${basePath}/studio_wasm_bg.wasm?v=${v}`;
            // Runtime dynamic import of static WASM glue emitted into public/wasm/
            const mod = (await import(/* webpackIgnore: true */ jsUrl)) as StudioWasmModule;
            await mod.default(wasmUrl);
            return mod;
        })();
    }
    return cachedMainThreadModule;
}

interface WorkerRequest {
    id: number;
    method: "version" | "evaluate" | "compare" | "sync_preset" | "sync_action";
    inputJson?: string;
    clubsJson?: string;
    presetJson?: string;
    stateJson?: string;
    actionJson?: string;
}

interface WorkerResponse {
    id: number;
    ok: boolean;
    payload?: string;
    error?: string;
}

function createWorkerRuntime(basePath = "/wasm"): StudioWasmRuntime | null {
    if (typeof window === "undefined" || typeof Worker === "undefined") {
        return null;
    }

    const origin = window.location.origin;
    const v = STUDIO_WASM_BUILD_ID;
    const workerSource = `
        let readyPromise = null;
        let wasmMod = null;

        async function ensureReady() {
            if (!readyPromise) {
                readyPromise = (async () => {
                    wasmMod = await import("${origin}${basePath}/studio_wasm.js?v=${v}");
                    await wasmMod.default("${origin}${basePath}/studio_wasm_bg.wasm?v=${v}");
                    return wasmMod;
                })();
            }
            return readyPromise;
        }

        self.onmessage = async (event) => {
            const { id, method, inputJson, clubsJson, presetJson, stateJson, actionJson } = event.data;
            try {
                const mod = await ensureReady();
                let payload = "";
                if (method === "version") {
                    payload = mod.studio_wasm_version();
                } else if (method === "evaluate") {
                    payload = mod.evaluate_shot_dispersion_json(inputJson);
                } else if (method === "compare") {
                    payload = mod.compare_clubs_json(inputJson, clubsJson);
                } else if (method === "sync_preset") {
                    payload = mod.build_local_sync_preset_json(presetJson);
                } else if (method === "sync_action") {
                    payload = mod.apply_local_sync_action_json(stateJson, actionJson);
                } else {
                    throw new Error("Unknown worker method: " + method);
                }
                self.postMessage({ id, ok: true, payload });
            } catch (err) {
                self.postMessage({
                    id,
                    ok: false,
                    error: err instanceof Error ? err.message : String(err),
                });
            }
        };
    `;

    const blob = new Blob([workerSource], { type: "application/javascript" });
    const blobUrl = URL.createObjectURL(blob);
    let worker: Worker;
    try {
        worker = new Worker(blobUrl, { type: "module" });
    } catch {
        URL.revokeObjectURL(blobUrl);
        return null;
    }

    let nextId = 1;
    const pending = new Map<number, { resolve: (value: string) => void; reject: (reason: Error) => void }>();

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
        const msg = event.data;
        const entry = pending.get(msg.id);
        if (!entry) {
            return;
        }
        pending.delete(msg.id);
        if (msg.ok && typeof msg.payload === "string") {
            entry.resolve(msg.payload);
        } else {
            entry.reject(new Error(msg.error ?? "WASM worker execution error"));
        }
    };

    worker.onerror = (event) => {
        for (const entry of pending.values()) {
            entry.reject(new Error(event.message || "WASM worker error"));
        }
        pending.clear();
    };

    const callWorker = (request: Omit<WorkerRequest, "id">): Promise<string> => {
        const id = nextId++;
        return new Promise((resolve, reject) => {
            pending.set(id, { resolve, reject });
            worker.postMessage({ id, ...request } satisfies WorkerRequest);
        });
    };

    return {
        version: "0.1.0",
        runtime: "rust-wasm-worker",
        async evaluateShotDispersion(input) {
            const raw = await callWorker({
                method: "evaluate",
                inputJson: JSON.stringify(input),
            });
            return JSON.parse(raw) as ShotDispersionOutput;
        },
        async compareClubs(input, clubs) {
            const raw = await callWorker({
                method: "compare",
                inputJson: JSON.stringify(input),
                clubsJson: JSON.stringify(clubs),
            });
            return JSON.parse(raw) as ClubComparisonRow[];
        },
        async buildLocalSyncPreset(preset) {
            const raw = await callWorker({
                method: "sync_preset",
                presetJson: JSON.stringify(preset),
            });
            return JSON.parse(raw) as LocalSyncState;
        },
        async applyLocalSyncAction(state, action) {
            const raw = await callWorker({
                method: "sync_action",
                stateJson: JSON.stringify(state),
                actionJson: JSON.stringify(action),
            });
            return JSON.parse(raw) as LocalSyncState;
        },
        dispose() {
            worker.terminate();
            URL.revokeObjectURL(blobUrl);
        },
    };
}

let sharedRuntimePromise: Promise<StudioWasmRuntime> | null = null;

export function getStudioWasmRuntime(basePath = "/wasm"): Promise<StudioWasmRuntime> {
    if (!sharedRuntimePromise) {
        sharedRuntimePromise = (async () => {
            const workerRuntime = createWorkerRuntime(basePath);
            if (workerRuntime) {
                try {
                    await workerRuntime.evaluateShotDispersion(DEFAULT_SHOT_DISPERSION_INPUT);
                    return workerRuntime;
                } catch {
                    workerRuntime.dispose();
                }
            }

            const mod = await loadMainThreadWasmModule(basePath);
            return {
                version: mod.studio_wasm_version(),
                runtime: "rust-wasm-main",
                async evaluateShotDispersion(input) {
                    return JSON.parse(
                        mod.evaluate_shot_dispersion_json(JSON.stringify(input)),
                    ) as ShotDispersionOutput;
                },
                async compareClubs(input, clubs) {
                    return JSON.parse(
                        mod.compare_clubs_json(JSON.stringify(input), JSON.stringify(clubs)),
                    ) as ClubComparisonRow[];
                },
                async buildLocalSyncPreset(preset) {
                    return JSON.parse(
                        mod.build_local_sync_preset_json(JSON.stringify(preset)),
                    ) as LocalSyncState;
                },
                async applyLocalSyncAction(state, action) {
                    return JSON.parse(
                        mod.apply_local_sync_action_json(JSON.stringify(state), JSON.stringify(action)),
                    ) as LocalSyncState;
                },
                dispose() {
                    // Main-thread WASM module remains cached for the tab lifecycle.
                },
            };
        })();
    }
    return sharedRuntimePromise;
}

export function serializeShotDispersionParams(input: ShotDispersionInput): URLSearchParams {
    const params = new URLSearchParams();
    params.set("carry", String(input.expectedCarryYards));
    params.set("target", String(input.targetDistanceYards));
    params.set("sdLong", String(input.longitudinalSdYards));
    params.set("sdLat", String(input.lateralSdYards));
    params.set("rho", String(input.correlation));
    params.set("aim", String(input.aimLateralYards));
    params.set("angle", String(input.aimAngleDeg));
    params.set("gw", String(input.greenWidthYards));
    params.set("gd", String(input.greenDepthYards));
    params.set("preset", input.preset);
    params.set("n", String(input.sampleCount));
    params.set("seed", String(input.seed));
    return params;
}

export function parseShotDispersionParams(params: URLSearchParams): ShotDispersionInput {
    const num = (key: string, fallback: number, min: number, max: number): number => {
        const raw = params.get(key);
        if (raw === null) {
            return fallback;
        }
        const parsed = Number(raw);
        if (!Number.isFinite(parsed)) {
            return fallback;
        }
        return Math.min(max, Math.max(min, parsed));
    };

    const presetRaw = params.get("preset");
    const validPresets = new Set([
        "water_right_bunker_left",
        "peninsula_green",
        "forced_carry",
        "open_green",
    ]);
    const preset =
        presetRaw && validPresets.has(presetRaw)
            ? (presetRaw as ShotDispersionInput["preset"])
            : DEFAULT_SHOT_DISPERSION_INPUT.preset;

    return {
        expectedCarryYards: num("carry", DEFAULT_SHOT_DISPERSION_INPUT.expectedCarryYards, 60, 300),
        targetDistanceYards: num("target", DEFAULT_SHOT_DISPERSION_INPUT.targetDistanceYards, 60, 300),
        longitudinalSdYards: num("sdLong", DEFAULT_SHOT_DISPERSION_INPUT.longitudinalSdYards, 2, 25),
        lateralSdYards: num("sdLat", DEFAULT_SHOT_DISPERSION_INPUT.lateralSdYards, 2, 28),
        correlation: num("rho", DEFAULT_SHOT_DISPERSION_INPUT.correlation, -0.85, 0.85),
        aimLateralYards: num("aim", DEFAULT_SHOT_DISPERSION_INPUT.aimLateralYards, -24, 24),
        aimAngleDeg: num("angle", DEFAULT_SHOT_DISPERSION_INPUT.aimAngleDeg, -12, 12),
        greenWidthYards: num("gw", DEFAULT_SHOT_DISPERSION_INPUT.greenWidthYards, 14, 42),
        greenDepthYards: num("gd", DEFAULT_SHOT_DISPERSION_INPUT.greenDepthYards, 14, 42),
        preset,
        sampleCount: Math.round(num("n", DEFAULT_SHOT_DISPERSION_INPUT.sampleCount, 50, 1200)),
        seed: Math.round(num("seed", DEFAULT_SHOT_DISPERSION_INPUT.seed, 1, 2_147_483_647)),
    };
}
