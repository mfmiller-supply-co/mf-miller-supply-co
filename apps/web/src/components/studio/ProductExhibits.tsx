import type { ProductFrontmatter } from "@studio/contracts";

export function ProductMark({
    accentTheme,
    size = 28,
}: {
    accentTheme: ProductFrontmatter["accentTheme"];
    size?: number;
}) {
    const map = {
        homeberry: { src: "/products/homeberry/symbol.svg", alt: "Homeberry mark" },
        dispersion: { src: "/products/dispersion/symbol.svg", alt: "Dispersion mark" },
        sentinel: { src: "/products/sentinel/symbol.svg", alt: "Sentinel mark" },
    } as const;
    const item = map[accentTheme];

    return (
        <img src={item.src} alt={item.alt} width={size} height={size} className="shrink-0 rounded-[4px]" />
    );
}

/**
 * Product-native visual exhibits.
 * - Homeberry: Authentic macOS and iPhone application captures that adapt to light/dark appearance.
 * - Dispersion: Precision links-course yardage & bivariate dispersion rangefinder plate.
 * - Sentinel: Verified Alder Ridge House control-plane desktop + mobile PWA 3D twin captures.
 */
export function ProductExhibit({ accentTheme }: { accentTheme: ProductFrontmatter["accentTheme"] }) {
    if (accentTheme === "homeberry") {
        return (
            <figure
                style={{ background: "var(--product-homeberry-stage)" }}
                className="relative overflow-hidden rounded-2xl border border-[var(--product-homeberry-border)] p-4 pb-6 shadow-[inset_0_1px_0_var(--glass-highlight)] sm:p-7"
            >
                <div className="relative mx-auto max-w-[38rem]">
                    {/* Authentic macOS Homeberry capture */}
                    <div className="overflow-hidden rounded-xl border border-black/10 shadow-[var(--shadow-device)]">
                        <img
                            src="/products/homeberry/mac-light.webp"
                            alt="Homeberry on macOS showing a shared Saturday at home family page with checklists and outline"
                            width={1600}
                            height={1040}
                            className="theme-img-light block h-auto w-full"
                        />
                        <img
                            src="/products/homeberry/mac-dark.webp"
                            alt="Homeberry on macOS in dark appearance showing a shared family workspace"
                            width={1600}
                            height={1040}
                            className="theme-img-dark block h-auto w-full"
                        />
                    </div>

                    {/* Authentic iPhone companion capture tucked at lower right */}
                    <div className="absolute -bottom-3 -right-2 w-[27%] min-w-[96px] overflow-hidden rounded-[12px] border border-black/15 bg-surface shadow-[var(--shadow-device)] sm:-bottom-4 sm:-right-3">
                        <img
                            src="/products/homeberry/iphone-light.webp"
                            alt="Homeberry on iPhone showing shared household pages"
                            width={480}
                            height={1043}
                            className="theme-img-light block h-auto w-full"
                        />
                        <img
                            src="/products/homeberry/iphone-dark.webp"
                            alt="Homeberry on iPhone in dark appearance"
                            width={480}
                            height={1043}
                            className="theme-img-dark block h-auto w-full"
                        />
                    </div>
                </div>
            </figure>
        );
    }

    if (accentTheme === "dispersion") {
        return (
            <figure
                className="relative overflow-hidden rounded-2xl border border-accent/25 bg-[#071911] p-4 pb-5 text-[#eaf3ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),var(--shadow-device)] sm:p-6"
                style={{
                    backgroundImage:
                        "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(27, 67, 48, 0.52), rgba(7, 25, 17, 0.96) 72%)",
                }}
            >
                <div className="mx-auto grid max-w-[38rem] grid-cols-3 items-end gap-2.5 sm:gap-4">
                    {/* Left flank: Tactical Aim Calculator */}
                    <div className="overflow-hidden rounded-[14px] border border-white/12 bg-[#0b130e] shadow-[0_14px_30px_rgba(0,0,0,0.45)] opacity-90 transition-all duration-300 hover:opacity-100 sm:rounded-[18px]">
                        <img
                            src="/products/dispersion/app-calculator.webp"
                            alt="Dispersion on iPhone showing tactical aim calculator with 98 percent green probability, 150 yard target, and club comparison"
                            width={540}
                            height={1170}
                            className="block h-auto w-full"
                        />
                    </div>

                    {/* Center hero: Pebble Beach Hole 7 Satellite Caddie */}
                    <div className="relative z-10 -mb-1 overflow-hidden rounded-[16px] border border-[#74a988]/45 bg-[#0b130e] shadow-[0_20px_44px_rgba(0,0,0,0.65),0_0_0_1px_rgba(116,169,136,0.16)] sm:rounded-[20px]">
                        <img
                            src="/products/dispersion/pebble-hole7-caddie.webp"
                            alt="Dispersion on iPhone showing Pebble Beach Hole 7 Par 3 satellite view with front, middle, and back yardages and shot dispersion ellipses"
                            width={540}
                            height={1170}
                            className="block h-auto w-full"
                        />
                    </div>

                    {/* Right flank: Practice Range Calibration */}
                    <div className="overflow-hidden rounded-[14px] border border-white/12 bg-[#0b130e] shadow-[0_14px_30px_rgba(0,0,0,0.45)] opacity-90 transition-all duration-300 hover:opacity-100 sm:rounded-[18px]">
                        <img
                            src="/products/dispersion/app-range.webp"
                            alt="Dispersion on iPhone showing full-swing practice calibration with Driver shot dispersion ellipses and carry/lateral standard deviations"
                            width={540}
                            height={1170}
                            className="block h-auto w-full"
                        />
                    </div>
                </div>

                <figcaption className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-[#9fb9aa]">
                    <span>Verified iOS Captures · Pebble Beach Hole 7</span>
                    <span className="text-[#cf9754]">SwiftUI · Apple Maps Metal · Rust Core</span>
                </figcaption>
            </figure>
        );
    }

    return (
        <figure className="relative overflow-hidden rounded-2xl border border-border bg-surface-subtle p-4 pb-5 shadow-[inset_0_1px_0_var(--glass-highlight),var(--shadow-device)] sm:p-6">
            <div className="relative mx-auto max-w-[38rem]">
                {/* Verified Sentinel Core desktop control plane capture */}
                <div className="overflow-hidden rounded-xl border border-border-strong bg-bg shadow-[var(--shadow-device)]">
                    <img
                        src="/products/sentinel/core-dashboard.webp"
                        alt="Sentinel desktop household control plane overview for Alder Ridge House displaying live weather, climate, lighting, cameras, UniFi network telemetry, automations, daily briefing, and maintenance"
                        width={1600}
                        height={1000}
                        className="block h-auto w-full"
                    />
                </div>

                {/* Verified Sentinel mobile PWA 3D Digital Twin tucked at lower right */}
                <div className="absolute -bottom-3 -right-2 w-[26%] min-w-[92px] overflow-hidden rounded-[14px] border border-border-strong bg-bg shadow-[var(--shadow-device)] sm:-bottom-4 sm:-right-3">
                    <img
                        src="/products/sentinel/core-mobile-twin.webp"
                        alt="Sentinel mobile PWA 3D Digital Twin for Alder Ridge House showing touch floor isolation bar, quick-action rail, and camera view presets"
                        width={540}
                        height={1169}
                        className="block h-auto w-full"
                    />
                </div>
            </div>

            <figcaption className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink-muted">
                <span>Verified Captures · Alder Ridge House Sandbox</span>
                <span className="text-copper">Rust Binary · React 19 PWA · .stwin v1.2.0</span>
            </figcaption>
        </figure>
    );
}
