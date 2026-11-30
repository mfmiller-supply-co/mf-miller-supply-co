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
 * - Sentinel: Sanitized Gruvbox dark control-plane telemetry plate.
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
            <figure className="overflow-hidden rounded-2xl border border-accent/25 bg-[#071911] text-[#eaf3ec] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),var(--shadow-device)]">
                <svg
                    viewBox="0 0 640 360"
                    className="block h-auto w-full"
                    role="img"
                    aria-label="Dispersion yardage and shot dispersion rangefinder plate: 162 yard 7-iron confidence ellipses over a putting green with water hazard right and bunker left"
                >
                    <defs>
                        <radialGradient id="disp-bg" cx="56%" cy="48%" r="65%">
                            <stop offset="0%" stopColor="#143b2a" />
                            <stop offset="100%" stopColor="#081a12" />
                        </radialGradient>
                    </defs>
                    <rect width="640" height="360" fill="url(#disp-bg)" />

                    {/* Fine survey yardage grid */}
                    <g stroke="#d8efe0" strokeOpacity="0.08" strokeWidth="1">
                        {[80, 160, 240, 320, 400, 480, 560].map((x) => (
                            <line key={x} x1={x} y1="0" x2={x} y2="360" />
                        ))}
                        {[60, 120, 180, 240, 300].map((y) => (
                            <line key={y} x1="0" y1={y} x2="640" y2={y} />
                        ))}
                    </g>

                    {/* Right water hazard */}
                    <path
                        d="M448 16 L624 16 L624 344 L466 344 L434 205 L458 118 Z"
                        fill="#1e5472"
                        fillOpacity="0.42"
                        stroke="#63a8cc"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                    />
                    <text
                        x="512"
                        y="324"
                        fill="#8bc5e3"
                        fillOpacity="0.85"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.2"
                    >
                        WATER · +1.0
                    </text>

                    {/* Front-left bunker */}
                    <ellipse
                        cx="248"
                        cy="236"
                        rx="34"
                        ry="52"
                        transform="rotate(-8 248 236)"
                        fill="#b89862"
                        fillOpacity="0.28"
                        stroke="#dfc28d"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                    />

                    {/* Putting green contour */}
                    <ellipse
                        cx="362"
                        cy="182"
                        rx="78"
                        ry="96"
                        fill="#2e8555"
                        fillOpacity="0.34"
                        stroke="#8de0ad"
                        strokeOpacity="0.85"
                        strokeWidth="1.6"
                    />
                    <ellipse
                        cx="362"
                        cy="182"
                        rx="54"
                        ry="68"
                        fill="none"
                        stroke="#8de0ad"
                        strokeOpacity="0.25"
                        strokeWidth="1"
                    />

                    {/* Correlated bivariate shot ellipses shifted to optimal aim */}
                    <g transform="translate(328, 178) rotate(-17)">
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="106"
                            ry="68"
                            fill="none"
                            stroke="#e2b47c"
                            strokeOpacity="0.8"
                            strokeWidth="1.2"
                            strokeDasharray="5 4"
                        />
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="72"
                            ry="46"
                            fill="#97e8b7"
                            fillOpacity="0.06"
                            stroke="#97e8b7"
                            strokeOpacity="0.9"
                            strokeWidth="1.5"
                        />
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="42"
                            ry="27"
                            fill="#ffffff"
                            fillOpacity="0.06"
                            stroke="#f6f9f4"
                            strokeWidth="1.6"
                        />
                    </g>

                    {/* Aim vector from tee */}
                    <line
                        x1="328"
                        y1="348"
                        x2="328"
                        y2="178"
                        stroke="#e2b47c"
                        strokeOpacity="0.6"
                        strokeWidth="1.2"
                        strokeDasharray="3 3"
                    />
                    <circle cx="328" cy="178" r="4.5" fill="none" stroke="#e2b47c" strokeWidth="2" />

                    {/* Pin */}
                    <circle cx="362" cy="182" r="3.5" fill="#f6f9f4" />
                    <line x1="362" y1="182" x2="362" y2="144" stroke="#f6f9f4" strokeWidth="1.6" />
                    <polygon points="362,144 380,151 362,158" fill="#8de0ad" />

                    {/* Clean typographic rangefinder telemetry */}
                    <text
                        x="28"
                        y="42"
                        fill="#8de0ad"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.6"
                    >
                        7 IRON · APPROACH
                    </text>
                    <text x="28" y="84" fill="#f6f9f4" fontSize="34" fontFamily="var(--font-serif)">
                        162 yd
                    </text>
                    <text x="28" y="106" fill="#9fb9aa" fontSize="11" fontFamily="var(--font-mono)">
                        F 146 · M 160 · B 174
                    </text>

                    <line x1="28" y1="128" x2="180" y2="128" stroke="#d8efe0" strokeOpacity="0.16" />

                    <text x="28" y="152" fill="#9fb9aa" fontSize="10" fontFamily="var(--font-mono)">
                        OPTIMAL AIM
                    </text>
                    <text x="28" y="172" fill="#e2b47c" fontSize="15" fontFamily="var(--font-mono)">
                        −8 yd Left of Pin
                    </text>

                    <text x="28" y="206" fill="#9fb9aa" fontSize="10" fontFamily="var(--font-mono)">
                        SPREAD (σ)
                    </text>
                    <text x="28" y="226" fill="#f6f9f4" fontSize="13" fontFamily="var(--font-mono)">
                        ±8.5 L · ±10.5 W
                    </text>

                    <text x="28" y="260" fill="#9fb9aa" fontSize="10" fontFamily="var(--font-mono)">
                        CORRELATION
                    </text>
                    <text x="28" y="280" fill="#f6f9f4" fontSize="13" fontFamily="var(--font-mono)">
                        ρ = −0.25
                    </text>

                    <text x="28" y="330" fill="#779685" fontSize="9.5" fontFamily="var(--font-mono)">
                        COURSE ATLAS SCHEMA V2 · MIT MATH
                    </text>
                </svg>
            </figure>
        );
    }

    return (
        <figure className="overflow-hidden rounded-2xl border border-white/10 bg-[#141615] text-[#ebdbb2] shadow-[inset_0_1px_0_rgba(255,255,255,0.07),var(--shadow-device)]">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#3c3836] px-4 py-3 font-mono text-[0.7rem] text-[#a89984] sm:px-5">
                <div className="flex items-center gap-2">
                    <img src="/products/sentinel/symbol.svg" alt="Sentinel crest" width={18} height={18} />
                    <span className="tracking-wider text-[#ebdbb2]">SENTINEL · LOCAL CONTROL PLANE</span>
                </div>
                <span className="text-[#b8bb26]">LAN ONLY</span>
            </div>

            <div className="grid gap-px bg-[#3c3836] sm:grid-cols-2">
                <div className="bg-[#1d2021] p-4 space-y-3 sm:p-5">
                    <div className="font-mono text-[0.68rem] uppercase tracking-wider text-[#a89984]">
                        Transport Surfaces
                    </div>
                    <ul className="space-y-2 font-mono text-xs text-[#ebdbb2]">
                        <li className="flex justify-between">
                            <span>Web &amp; iPad Wall View</span>
                            <span className="text-[#83a598]">React 19</span>
                        </li>
                        <li className="flex justify-between">
                            <span>Apple Home Bridge</span>
                            <span className="text-[#83a598]">Rust HAP-IP</span>
                        </li>
                        <li className="flex justify-between">
                            <span>CLI &amp; Automation Engine</span>
                            <span className="text-[#83a598]">Typed Bus</span>
                        </li>
                        <li className="flex justify-between">
                            <span>Agent Interface</span>
                            <span className="text-[#83a598]">Scoped MCP</span>
                        </li>
                    </ul>
                </div>

                <div className="bg-[#1d2021] p-4 space-y-3 sm:p-5">
                    <div className="font-mono text-[0.68rem] uppercase tracking-wider text-[#a89984]">
                        Local Integrations
                    </div>
                    <ul className="space-y-2 font-mono text-xs text-[#ebdbb2]">
                        <li className="flex justify-between">
                            <span>Lighting</span>
                            <span className="text-[#fabd2f]">CLIP v2 SSE</span>
                        </li>
                        <li className="flex justify-between">
                            <span>Climate</span>
                            <span className="text-[#fabd2f]">Local HAP-IP</span>
                        </li>
                        <li className="flex justify-between">
                            <span>Cameras &amp; Doorbell</span>
                            <span className="text-[#fabd2f]">fMP4 Copy</span>
                        </li>
                        <li className="flex justify-between">
                            <span>House Registry</span>
                            <span className="text-[#fabd2f]">SQLite WAL</span>
                        </li>
                    </ul>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#3c3836] bg-[#282828] px-5 py-3 font-mono text-[0.7rem] text-[#a89984]">
                <span>Single Rust binary · Zero mandatory clouds</span>
                <span className="text-[#d5c4a1]">Sanitized architectural view</span>
            </div>
        </figure>
    );
}
