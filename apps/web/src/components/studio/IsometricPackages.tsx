"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import { useId } from "react";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";

/**
 * VoidZero-inspired isometric 3D exploded software package / hardware cartridge.
 * Features matte pebble-grained dark anodized walls, luminous internal core chamber,
 * levitating beveled lid (lifts further on hover/selection), and technical leader callouts.
 */
export function IsometricSoftwareBox({
    accentTheme,
    active = false,
    compact = false,
    showCallouts = true,
}: {
    accentTheme: ProductFrontmatter["accentTheme"];
    active?: boolean;
    compact?: boolean;
    showCallouts?: boolean;
}) {
    const uid = useId().replace(/:/g, "");
    const meta = PRODUCT_PACKAGE_META[accentTheme];

    return (
        <div className="iso-pkg relative mx-auto w-full select-none" data-active={active ? "true" : "false"}>
            <svg
                viewBox={compact ? "60 12 260 228" : "0 8 380 238"}
                className="block h-auto w-full overflow-visible"
                role="img"
                aria-label={`${meta.sku} ${accentTheme} packaged software isometric 3D unit`}
            >
                <defs>
                    {/* Subtle anodized pebble grain matching tactile dark hardware */}
                    <filter id={`grain-${uid}`} x="0%" y="0%" width="100%" height="100%">
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.9"
                            numOctaves="2"
                            seed="7"
                            result="noise"
                        />
                        <feColorMatrix
                            type="matrix"
                            values="0 0 0 0 0.9  0 0 0 0 0.89  0 0 0 0 0.85  0 0 0 0.09 0"
                        />
                    </filter>

                    {/* Soft ambient bloom behind the opened chamber */}
                    <radialGradient id={`ambient-${uid}`} cx="50%" cy="46%" r="48%">
                        <stop offset="0%" stopColor={meta.glowPrimary} stopOpacity="0.42" />
                        <stop offset="52%" stopColor={meta.glowSecondary} stopOpacity="0.14" />
                        <stop offset="100%" stopColor={meta.glowPrimary} stopOpacity="0" />
                    </radialGradient>

                    {/* Volumetric upward light pouring out of the internal box cavity */}
                    <linearGradient id={`cavity-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stopColor={meta.glowPrimary} stopOpacity="0.92" />
                        <stop offset="55%" stopColor={meta.glowSecondary} stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#ede9df" stopOpacity="0.18" />
                    </linearGradient>

                    {/* Core chamber floor */}
                    <radialGradient id={`core-floor-${uid}`} cx="50%" cy="52%" r="54%">
                        <stop offset="0%" stopColor="#fff8eb" stopOpacity="0.88" />
                        <stop offset="36%" stopColor={meta.glowPrimary} stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#121614" stopOpacity="0.95" />
                    </radialGradient>

                    {/* Matte anodized left housing face */}
                    <linearGradient id={`wall-left-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#1c211e" />
                        <stop offset="100%" stopColor="#0f1210" />
                    </linearGradient>

                    {/* Matte anodized right housing face (deeper shadow) */}
                    <linearGradient id={`wall-right-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#141815" />
                        <stop offset="100%" stopColor="#0a0c0b" />
                    </linearGradient>

                    {/* Floating lid top bevel */}
                    <linearGradient id={`lid-top-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#232925" />
                        <stop offset="48%" stopColor="#121613" />
                        <stop offset="100%" stopColor="#090b0a" />
                    </linearGradient>

                    {/* Lid specular rim */}
                    <linearGradient id={`lid-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#ede9df" stopOpacity="0.34" />
                        <stop offset="50%" stopColor={meta.glowPrimary} stopOpacity="0.52" />
                        <stop offset="100%" stopColor="#ede9df" stopOpacity="0.14" />
                    </linearGradient>

                    <clipPath id={`body-clip-${uid}`}>
                        <path d="M126 116 L190 152 L254 116 L254 156 Q254 164 247 168 L197 196 Q190 200 183 196 L133 168 Q126 164 126 156 Z" />
                    </clipPath>
                </defs>

                {/* Ambient halo behind box */}
                <ellipse
                    cx="190"
                    cy="126"
                    rx="102"
                    ry="68"
                    fill={`url(#ambient-${uid})`}
                    className="iso-glow opacity-75"
                />

                {/* Floating lower base reflection wafer (VoidZero signature) */}
                <g className="iso-base-plate opacity-75">
                    <path
                        d="M190 162 L248 194 Q254 197.5 248 201 L196 230 Q190 233.5 184 230 L132 201 Q126 197.5 132 194 Z"
                        fill="#0a0d0b"
                        fillOpacity="0.72"
                        stroke={meta.rimStroke}
                        strokeWidth="1"
                    />
                    <path
                        d="M190 171 L236 196.5 L190 222 L144 196.5 Z"
                        fill="none"
                        stroke="#ede9df"
                        strokeOpacity="0.06"
                        strokeWidth="0.8"
                    />
                </g>

                {/* Technical dotted callout leader lines */}
                {showCallouts && !compact ? (
                    <g className="iso-callout opacity-75">
                        {/* Left callout */}
                        <line
                            x1="14"
                            y1="95"
                            x2="122"
                            y2="95"
                            stroke="#ede9df"
                            strokeOpacity="0.22"
                            strokeWidth="1"
                            strokeDasharray="2 3"
                        />
                        <circle cx="122" cy="95" r="2" fill={meta.glowPrimary} />
                        <text
                            x="14"
                            y="88"
                            fill="var(--ink-secondary)"
                            fontSize="8.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1.3"
                        >
                            {meta.leftCallout}
                        </text>

                        {/* Right callout */}
                        <line
                            x1="258"
                            y1="176"
                            x2="366"
                            y2="176"
                            stroke="#ede9df"
                            strokeOpacity="0.22"
                            strokeWidth="1"
                            strokeDasharray="2 3"
                        />
                        <circle cx="258" cy="176" r="2" fill={meta.glowSecondary} />
                        <text
                            x="366"
                            y="169"
                            textAnchor="end"
                            fill="var(--ink-secondary)"
                            fontSize="8.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1.3"
                        >
                            {meta.rightCallout}
                        </text>
                    </g>
                ) : null}

                {/* Main Matte Anodized Lower Housing */}
                <g>
                    {/* Inner rim shadow & luminous chamber bowl */}
                    <path
                        d="M190 80 L254 116 L190 152 L126 116 Z"
                        fill={`url(#core-floor-${uid})`}
                        stroke={meta.rimStroke}
                        strokeWidth="1.2"
                    />

                    {/* Vertical light curtain rising from inside the opened box */}
                    <g className="iso-glow opacity-80">
                        <path
                            d="M138 115 L190 144 L242 115 L236 88 L190 112 L144 88 Z"
                            fill={`url(#cavity-${uid})`}
                            opacity="0.72"
                        />
                        {/* Subtle fluted light rays inside cavity */}
                        <line
                            x1="164"
                            y1="128"
                            x2="164"
                            y2="94"
                            stroke="#fff7ea"
                            strokeOpacity="0.25"
                            strokeWidth="2"
                        />
                        <line
                            x1="190"
                            y1="142"
                            x2="190"
                            y2="100"
                            stroke="#fff7ea"
                            strokeOpacity="0.4"
                            strokeWidth="2.5"
                        />
                        <line
                            x1="216"
                            y1="128"
                            x2="216"
                            y2="94"
                            stroke="#fff7ea"
                            strokeOpacity="0.25"
                            strokeWidth="2"
                        />
                    </g>

                    {/* Left front beveled wall */}
                    <path
                        d="M126 116 L190 152 L190 198 Q186 198 183 196 L133 168 Q126 164 126 156 Z"
                        fill={`url(#wall-left-${uid})`}
                    />

                    {/* Right front beveled wall */}
                    <path
                        d="M190 152 L254 116 L254 156 Q254 164 247 168 L197 196 Q194 198 190 198 Z"
                        fill={`url(#wall-right-${uid})`}
                    />

                    {/* Matte pebble grain overlay clipped to housing walls */}
                    <rect
                        x="124"
                        y="114"
                        width="132"
                        height="88"
                        filter={`url(#grain-${uid})`}
                        clipPath={`url(#body-clip-${uid})`}
                    />

                    {/* Outer crisp anodized rim lines */}
                    <path
                        d="M126 116 L190 152 L254 116 L254 156 Q254 164 247 168 L197 196 Q190 200 183 196 L133 168 Q126 164 126 156 Z"
                        fill="none"
                        stroke="#ede9df"
                        strokeOpacity="0.16"
                        strokeWidth="1"
                    />
                    {/* Luminous lip catching internal light */}
                    <path
                        d="M127 116 L190 152 L253 116"
                        fill="none"
                        stroke={meta.glowPrimary}
                        strokeOpacity="0.72"
                        strokeWidth="1.25"
                    />
                    {/* Center corner ridge */}
                    <line
                        x1="190"
                        y1="152"
                        x2="190"
                        y2="198"
                        stroke="#ede9df"
                        strokeOpacity="0.12"
                        strokeWidth="1"
                    />

                    {/* Isometric stamped monogram on left bevel face */}
                    <text
                        transform="matrix(0.866 0.49 0 1 141 154)"
                        fill="#ede9df"
                        fillOpacity="0.92"
                        fontSize="16"
                        fontWeight="600"
                        fontFamily="var(--font-sans)"
                        letterSpacing="0.8"
                    >
                        {meta.monogram}
                    </text>

                    {/* Isometric stamped catalog SKU on right bevel face */}
                    <text
                        transform="matrix(0.866 -0.49 0 1 200 179)"
                        fill={meta.labelColor}
                        fillOpacity="0.9"
                        fontSize="8.5"
                        fontWeight="500"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.1"
                    >
                        {meta.sku}
                    </text>
                </g>

                {/* Floating Beveled Top Lid (lifts cleanly on hover or active selection) */}
                <g className="iso-lid">
                    {/* Thin lid thickness lip */}
                    <path
                        d="M128 73 L190 108 L252 73 L252 79 Q252 82 248 84 L194 114 Q190 116 186 114 L132 84 Q128 82 128 79 Z"
                        fill="#101412"
                        stroke={meta.rimStroke}
                        strokeWidth="0.9"
                    />

                    {/* Lid top matte face */}
                    <path
                        d="M190 36 L250 70 Q254 72.5 250 75 L194 107 Q190 109.5 186 107 L130 75 Q126 72.5 130 70 Z"
                        fill={`url(#lid-top-${uid})`}
                        stroke={`url(#lid-rim-${uid})`}
                        strokeWidth="1.2"
                    />

                    {/* Subtle machined inner registration border on lid */}
                    <path
                        d="M190 45 L238 72.5 L190 100 L142 72.5 Z"
                        fill="none"
                        stroke="#ede9df"
                        strokeOpacity="0.09"
                        strokeWidth="0.9"
                    />

                    {/* Engraved minimalist geometric emblem on lid top */}
                    {accentTheme === "homeberry" ? (
                        <g transform="translate(190 72.5)">
                            <path
                                d="M0 -11 L15 -2.5 L15 5 L0 13.5 L-15 5 L-15 -2.5 Z"
                                fill="none"
                                stroke={meta.glowPrimary}
                                strokeOpacity="0.85"
                                strokeWidth="1.25"
                            />
                            <circle cx="0" cy="1" r="3" fill={meta.glowPrimary} fillOpacity="0.85" />
                        </g>
                    ) : accentTheme === "dispersion" ? (
                        <g transform="translate(190 72.5)">
                            <ellipse
                                cx="0"
                                cy="0"
                                rx="20"
                                ry="11"
                                fill="none"
                                stroke={meta.glowPrimary}
                                strokeOpacity="0.72"
                                strokeWidth="1.1"
                            />
                            <ellipse
                                cx="0"
                                cy="0"
                                rx="10"
                                ry="5.5"
                                fill="none"
                                stroke={meta.glowSecondary}
                                strokeOpacity="0.9"
                                strokeWidth="1.1"
                                strokeDasharray="2 2"
                            />
                            <circle cx="0" cy="0" r="2.2" fill="#ede9df" />
                        </g>
                    ) : (
                        <g transform="translate(190 72.5)">
                            <path
                                d="M-16 0 L0 -9 L16 0 L0 9 Z"
                                fill="none"
                                stroke={meta.glowPrimary}
                                strokeOpacity="0.85"
                                strokeWidth="1.2"
                            />
                            <line
                                x1="-8"
                                y1="0"
                                x2="8"
                                y2="0"
                                stroke="#ede9df"
                                strokeOpacity="0.65"
                                strokeWidth="1.1"
                            />
                            <circle cx="0" cy="0" r="2.2" fill={meta.glowPrimary} />
                        </g>
                    )}
                </g>
            </svg>
        </div>
    );
}

/**
 * VoidZero top-left inspired isometric pipeline diagram:
 * Glowing Rust/WASM hardware cube linked by a luminous bus into stacked floating crate layers.
 */
export function IsometricWasmStack() {
    const uid = useId().replace(/:/g, "");
    return (
        <div className="iso-pkg w-full select-none">
            <svg
                viewBox="0 0 420 185"
                className="block h-auto w-full overflow-visible"
                role="img"
                aria-label="Isometric diagram of Rust WebAssembly core connected to studio-math, studio-geometry, and studio-wasm crates"
            >
                <defs>
                    <radialGradient id={`rs-glow-${uid}`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#74a988" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#74a988" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id={`trace-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#74a988" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#cf9754" stopOpacity="0.7" />
                        <stop offset="100%" stopColor="#74a988" stopOpacity="0.3" />
                    </linearGradient>
                </defs>

                {/* Subtle glowing trace connecting RS cube to stacked crate layers */}
                <line x1="138" y1="92" x2="262" y2="92" stroke={`url(#trace-${uid})`} strokeWidth="1.2" />

                {/* Inline pill on the trace (VoidZero @vitejs/plugin- style) */}
                <g transform="translate(154, 79)">
                    <rect
                        width="92"
                        height="26"
                        rx="6"
                        fill="var(--bg)"
                        stroke="var(--accent-border)"
                        strokeWidth="1"
                    />
                    <text
                        x="46"
                        y="16.5"
                        textAnchor="middle"
                        fill="var(--accent)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        @studio/wasm
                    </text>
                </g>

                {/* Left glowing isometric Rust core cube */}
                <ellipse cx="86" cy="94" rx="64" ry="44" fill={`url(#rs-glow-${uid})`} />
                <g className="iso-lid">
                    <path
                        d="M42 86 L86 111 L130 86 L130 109 Q130 115 124 118 L91 137 Q86 140 81 137 L48 118 Q42 115 42 109 Z"
                        fill="#121714"
                        stroke="#74a988"
                        strokeOpacity="0.48"
                        strokeWidth="1.1"
                    />
                    <path
                        d="M86 60 L127 83.5 Q131 86 127 88.5 L90 110 Q86 112.5 82 110 L45 88.5 Q41 86 45 83.5 Z"
                        fill="#19211c"
                        stroke="#74a988"
                        strokeOpacity="0.75"
                        strokeWidth="1.2"
                    />
                    <text
                        transform="matrix(0.866 0.49 -0.866 0.49 86 89)"
                        textAnchor="middle"
                        fill="#ede9df"
                        fontSize="13"
                        fontWeight="600"
                        fontFamily="var(--font-mono)"
                    >
                        RUST
                    </text>
                </g>

                {/* Right stacked floating translucent isometric crate layers */}
                {[
                    { y: 126, label: "studio-wasm", stroke: "rgba(237,233,223,0.14)", opacity: 0.7 },
                    { y: 96, label: "studio-geometry", stroke: "rgba(207,151,84,0.34)", opacity: 0.85 },
                    { y: 66, label: "studio-math", stroke: "rgba(116,169,136,0.52)", opacity: 1 },
                ].map((layer, index) => (
                    <g
                        key={layer.label}
                        className={index === 2 ? "iso-lid" : index === 0 ? "iso-base-plate" : undefined}
                        opacity={layer.opacity}
                    >
                        <path
                            d={`M326 ${layer.y - 24} L374 ${layer.y + 2} Q378 ${layer.y + 4.5} 374 ${layer.y + 7} L330 ${layer.y + 32} Q326 ${layer.y + 34.5} 322 ${layer.y + 32} L278 ${layer.y + 7} Q274 ${layer.y + 4.5} 278 ${layer.y + 2} Z`}
                            fill="#0e1210"
                            fillOpacity="0.88"
                            stroke={layer.stroke}
                            strokeWidth="1"
                        />
                        <text
                            transform={`matrix(0.866 0.47 -0.866 0.47 325 ${layer.y + 6})`}
                            textAnchor="middle"
                            fill="#ede9df"
                            fillOpacity={index === 2 ? "0.92" : "0.65"}
                            fontSize="8.5"
                            fontFamily="var(--font-mono)"
                        >
                            {layer.label}
                        </text>
                    </g>
                ))}
            </svg>
        </div>
    );
}

/**
 * VoidZero bottom-left inspired exploded local-first CRDT sync box:
 * Matte dark housing with lifted lid, glowing brass/pine chamber, and dotted technical leaders.
 */
export function IsometricSyncVault() {
    const uid = useId().replace(/:/g, "");
    return (
        <div className="iso-pkg w-full select-none">
            <svg
                viewBox="0 0 420 185"
                className="block h-auto w-full overflow-visible"
                role="img"
                aria-label="Exploded isometric diagram of local-first CRDT sync cube with encrypted HBSYNC01 envelope"
            >
                <defs>
                    <radialGradient id={`sync-amb-${uid}`} cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#cf9754" stopOpacity="0.4" />
                        <stop offset="60%" stopColor="#74a988" stopOpacity="0.14" />
                        <stop offset="100%" stopColor="#74a988" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id={`sync-core-${uid}`} x1="0%" y1="100%" x2="0%" y2="0%">
                        <stop offset="0%" stopColor="#cf9754" stopOpacity="0.9" />
                        <stop offset="55%" stopColor="#74a988" stopOpacity="0.58" />
                        <stop offset="100%" stopColor="#ede9df" stopOpacity="0.12" />
                    </linearGradient>
                </defs>

                <ellipse
                    cx="210"
                    cy="96"
                    rx="96"
                    ry="54"
                    fill={`url(#sync-amb-${uid})`}
                    className="iso-glow opacity-80"
                />

                {/* Dotted technical leader callouts */}
                <g className="iso-callout opacity-80">
                    <line
                        x1="22"
                        y1="72"
                        x2="152"
                        y2="72"
                        stroke="#ede9df"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                    />
                    <circle cx="152" cy="72" r="2" fill="#74a988" />
                    <text
                        x="22"
                        y="65"
                        fill="var(--ink-secondary)"
                        fontSize="8.5"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.3"
                    >
                        YRS CRDT STATE
                    </text>

                    <line
                        x1="268"
                        y1="138"
                        x2="398"
                        y2="138"
                        stroke="#ede9df"
                        strokeOpacity="0.22"
                        strokeWidth="1"
                        strokeDasharray="2 3"
                    />
                    <circle cx="268" cy="138" r="2" fill="#cf9754" />
                    <text
                        x="398"
                        y="131"
                        textAnchor="end"
                        fill="var(--ink-secondary)"
                        fontSize="8.5"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.3"
                    >
                        HBSYNC01 CIPHER
                    </text>
                </g>

                {/* Base plate */}
                <path
                    d="M210 124 L260 151 Q265 154 260 157 L215 181 Q210 184 205 181 L160 157 Q155 154 160 151 Z"
                    fill="#0a0c0b"
                    fillOpacity="0.72"
                    stroke="rgba(207, 151, 84, 0.42)"
                    strokeWidth="1"
                    className="iso-base-plate opacity-80"
                />

                {/* Lower housing + glowing core */}
                <path
                    d="M210 62 L262 91 L210 120 L158 91 Z"
                    fill="#18201b"
                    stroke="#cf9754"
                    strokeOpacity="0.6"
                    strokeWidth="1.1"
                />
                <path
                    d="M168 90 L210 114 L252 90 L246 66 L210 86 L174 66 Z"
                    fill={`url(#sync-core-${uid})`}
                    className="iso-glow opacity-85"
                />
                <path
                    d="M158 91 L210 120 L210 158 L164 133 Q158 129.5 158 123 Z"
                    fill="#181c19"
                    stroke="#ede9df"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                />
                <path
                    d="M210 120 L262 91 L262 123 Q262 129.5 256 133 L210 158 Z"
                    fill="#101311"
                    stroke="#ede9df"
                    strokeOpacity="0.12"
                    strokeWidth="1"
                />
                <text
                    transform="matrix(0.866 0.49 0 1 169 124)"
                    fill="#ede9df"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="var(--font-mono)"
                >
                    E2E
                </text>

                {/* Lifted top lid */}
                <g className="iso-lid">
                    <path
                        d="M210 22 L258 49 Q262 51.5 258 54 L214 79 Q210 81.5 206 79 L162 54 Q158 51.5 162 49 Z"
                        fill="#151916"
                        stroke="#74a988"
                        strokeOpacity="0.65"
                        strokeWidth="1.2"
                    />
                    <path
                        d="M210 31 L246 51.5 L210 72 L174 51.5 Z"
                        fill="none"
                        stroke="#ede9df"
                        strokeOpacity="0.1"
                        strokeWidth="0.8"
                    />
                </g>
            </svg>
        </div>
    );
}
