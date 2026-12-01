const STORAGE_KEY = "mfm.studio.detentAudio.v1";

type DetentKind = "switch" | "dial" | "latch" | "stamp";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === "undefined") {
        return null;
    }
    const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
        return null;
    }
    if (!sharedCtx) {
        sharedCtx = new Ctor();
    }
    if (sharedCtx.state === "suspended") {
        void sharedCtx.resume().catch(() => undefined);
    }
    return sharedCtx;
}

export function isDetentAudioEnabled(): boolean {
    if (typeof window === "undefined") {
        return false;
    }
    try {
        return window.localStorage.getItem(STORAGE_KEY) === "1";
    } catch {
        return false;
    }
}

export function setDetentAudioEnabled(enabled: boolean): void {
    if (typeof window === "undefined") {
        return;
    }
    try {
        window.localStorage.setItem(STORAGE_KEY, enabled ? "1" : "0");
    } catch {
        // Ignore restricted storage contexts
    }
}

export function toggleDetentAudio(): boolean {
    const next = !isDetentAudioEnabled();
    setDetentAudioEnabled(next);
    if (next) {
        playDetentClick("switch", true);
    }
    return next;
}

/**
 * Synthesizes an ultra-subtle mechanical Leica/brass detent click via Web Audio API.
 * Strictly opt-in (off by default); zero audio files or network requests.
 */
export function playDetentClick(kind: DetentKind = "switch", force = false): void {
    if (!force && !isDetentAudioEnabled()) {
        return;
    }
    const ctx = getAudioContext();
    if (!ctx) {
        return;
    }

    const now = ctx.currentTime;

    // Micro transient oscillator for machined metal body resonance
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();

    const params: Record<DetentKind, { f0: number; f1: number; dur: number; peak: number }> = {
        switch: { f0: 1850, f1: 620, dur: 0.018, peak: 0.045 },
        dial: { f0: 2400, f1: 980, dur: 0.014, peak: 0.04 },
        latch: { f0: 1320, f1: 420, dur: 0.024, peak: 0.055 },
        stamp: { f0: 480, f1: 140, dur: 0.042, peak: 0.07 },
    };
    const p = params[kind];

    osc.type = "triangle";
    osc.frequency.setValueAtTime(p.f0, now);
    osc.frequency.exponentialRampToValueAtTime(p.f1, now + p.dur);

    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.linearRampToValueAtTime(p.peak, now + 0.0018);
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + p.dur + 0.005);
}
