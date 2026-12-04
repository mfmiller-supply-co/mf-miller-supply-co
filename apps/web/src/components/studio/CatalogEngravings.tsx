"use client";

import type { ProductFrontmatter } from "@studio/contracts";

/**
 * Custom 1897 Sears mail-order copperplate / woodcut line-engraving illustrations
 * for the Americana General Store Catalogue Edition.
 */
export function CatalogEngraving({ theme }: { theme: ProductFrontmatter["accentTheme"] }) {
    if (theme === "homeberry") {
        return (
            <svg
                viewBox="0 0 280 170"
                className="h-auto w-full max-w-[260px] text-[#1b140d]"
                role="img"
                aria-label="Woodcut engraving of Homeberry family ledger, brass padlock, and fountain pen"
            >
                <defs>
                    <pattern
                        id="hb-hatch"
                        width="5"
                        height="5"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(35)"
                    >
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="5"
                            stroke="currentColor"
                            strokeWidth="0.7"
                            opacity="0.28"
                        />
                    </pattern>
                    <pattern id="hb-cross" width="6" height="6" patternUnits="userSpaceOnUse">
                        <path d="M0 3H6M3 0V6" stroke="currentColor" strokeWidth="0.55" opacity="0.22" />
                    </pattern>
                </defs>
                {/* Ground shadow hatching */}
                <ellipse cx="140" cy="146" rx="108" ry="12" fill="url(#hb-hatch)" />
                {/* Open thick ledger book */}
                <path
                    d="M36 42 Q88 32 140 46 Q192 32 244 42 L250 132 Q196 122 140 138 Q84 122 30 132 Z"
                    fill="#fbf3de"
                    stroke="currentColor"
                    strokeWidth="2"
                />
                <path
                    d="M30 132 L30 139 Q84 129 140 144 Q196 129 250 139 L250 132"
                    fill="url(#hb-cross)"
                    stroke="currentColor"
                    strokeWidth="1.6"
                />
                {/* Center spine crease */}
                <path d="M140 46 L140 138" stroke="currentColor" strokeWidth="1.8" />
                <path
                    d="M137 46 L137 136 M143 46 L143 136"
                    stroke="currentColor"
                    strokeWidth="0.7"
                    opacity="0.45"
                />

                {/* Left ledger page: Household Checklist */}
                <text
                    x="52"
                    y="61"
                    fontFamily="serif"
                    fontSize="8.5"
                    fontWeight="700"
                    fill="#8f1d14"
                    letterSpacing="0.8"
                >
                    SATURDAY LIST
                </text>
                <line x1="50" y1="65" x2="126" y2="65" stroke="currentColor" strokeWidth="1" />
                {[76, 89, 102, 115].map((y, idx) => (
                    <g key={y}>
                        <rect
                            x="52"
                            y={y - 6}
                            width="7"
                            height="7"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.1"
                        />
                        {idx < 2 ? (
                            <path
                                d={`M53.5 ${y - 2.5} L55.5 ${y - 0.5} L58.5 ${y - 5}`}
                                fill="none"
                                stroke="#8f1d14"
                                strokeWidth="1.4"
                            />
                        ) : null}
                        <line
                            x1="64"
                            y1={y - 2}
                            x2={idx === 2 ? "118" : "124"}
                            y2={y - 2}
                            stroke="currentColor"
                            strokeWidth="1"
                            strokeDasharray={idx === 3 ? "2 2" : undefined}
                        />
                    </g>
                ))}

                {/* Right ledger page: Engraved Brass Padlock ("LOCAL SQLITE") */}
                <path
                    d="M178 72 V60 A14 14 0 0 1 206 60 V72"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.2"
                />
                <path d="M181 72 V60 A11 11 0 0 1 203 60 V72" fill="none" stroke="#fbf3de" strokeWidth="1" />
                <rect
                    x="170"
                    y="72"
                    width="44"
                    height="36"
                    rx="3"
                    fill="url(#hb-hatch)"
                    stroke="currentColor"
                    strokeWidth="2"
                />
                <rect
                    x="174"
                    y="76"
                    width="36"
                    height="28"
                    rx="1.5"
                    fill="#fbf3de"
                    stroke="currentColor"
                    strokeWidth="0.9"
                />
                <circle cx="192" cy="87" r="3.5" fill="currentColor" />
                <path d="M190.5 89 L189.5 98 L194.5 98 L193.5 89 Z" fill="currentColor" />
                <text
                    x="192"
                    y="121"
                    textAnchor="middle"
                    fontFamily="monospace"
                    fontSize="7"
                    fontWeight="700"
                    fill="currentColor"
                >
                    LOCAL SQLITE · E2EE
                </text>

                {/* Ribbon bookmark + dipping fountain pen */}
                <path
                    d="M134 137 L134 156 L140 151 L146 156 L146 137 Z"
                    fill="#8f1d14"
                    stroke="currentColor"
                    strokeWidth="1.2"
                />
                <g transform="translate(216 28) rotate(32)">
                    <path d="M0 0 L6 46 L3 58 L0 46 Z" fill="#1b140d" />
                    <path
                        d="M1.5 46 L4.5 46 L3 58 Z"
                        fill="#fbf3de"
                        stroke="currentColor"
                        strokeWidth="0.8"
                    />
                </g>

                {/* Plate figure caption */}
                <text
                    x="140"
                    y="166"
                    textAnchor="middle"
                    fontFamily="serif"
                    fontSize="8"
                    fontStyle="italic"
                    fill="currentColor"
                    opacity="0.8"
                >
                    Fig. I. — Warranted Free of Cloud Landlords &amp; Monthly Rent
                </text>
            </svg>
        );
    }

    if (theme === "dispersion") {
        return (
            <svg
                viewBox="0 0 280 170"
                className="h-auto w-full max-w-[260px] text-[#1b140d]"
                role="img"
                aria-label="Woodcut engraving of Dispersion brass surveying compass, golf ball, and Gaussian ellipses"
            >
                <defs>
                    <pattern
                        id="dp-hatch"
                        width="5"
                        height="5"
                        patternUnits="userSpaceOnUse"
                        patternTransform="rotate(-35)"
                    >
                        <line
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="5"
                            stroke="currentColor"
                            strokeWidth="0.7"
                            opacity="0.28"
                        />
                    </pattern>
                </defs>
                {/* Ground hatching */}
                <ellipse cx="140" cy="144" rx="112" ry="13" fill="url(#dp-hatch)" />

                {/* Left: 2D Gaussian Dispersion Ellipses & Pin Flag */}
                <g transform="translate(100 84)">
                    <line
                        x1="-68"
                        y1="0"
                        x2="68"
                        y2="0"
                        stroke="currentColor"
                        strokeWidth="0.8"
                        strokeDasharray="3 3"
                        opacity="0.55"
                    />
                    <line
                        x1="0"
                        y1="-54"
                        x2="0"
                        y2="54"
                        stroke="currentColor"
                        strokeWidth="0.8"
                        strokeDasharray="3 3"
                        opacity="0.55"
                    />
                    <ellipse
                        cx="0"
                        cy="0"
                        rx="56"
                        ry="38"
                        transform="rotate(-12)"
                        fill="url(#dp-hatch)"
                        stroke="currentColor"
                        strokeWidth="1.4"
                    />
                    <ellipse
                        cx="0"
                        cy="0"
                        rx="38"
                        ry="25"
                        transform="rotate(-12)"
                        fill="#fbf3de"
                        stroke="#214e34"
                        strokeWidth="1.5"
                        strokeDasharray="4 2"
                    />
                    <ellipse
                        cx="0"
                        cy="0"
                        rx="20"
                        ry="13"
                        transform="rotate(-12)"
                        fill="none"
                        stroke="#8f1d14"
                        strokeWidth="1.6"
                    />
                    {/* Vintage flagstick */}
                    <line x1="8" y1="4" x2="8" y2="-46" stroke="currentColor" strokeWidth="1.8" />
                    <path
                        d="M8 -46 L34 -37 L8 -28 Z"
                        fill="#8f1d14"
                        stroke="currentColor"
                        strokeWidth="1.2"
                    />
                    <circle cx="8" cy="4" r="3" fill="currentColor" />
                    {/* Engraved scatter dots */}
                    {[
                        [-14, -4],
                        [-6, 8],
                        [14, -6],
                        [22, 6],
                        [-24, 10],
                        [4, -14],
                        [-8, -12],
                        [18, 12],
                        [-18, -14],
                        [28, -10],
                    ].map(([dx, dy], i) => (
                        <circle key={i} cx={dx} cy={dy} r="1.7" fill="currentColor" />
                    ))}
                </g>

                {/* Right: Engraved Gutta-Percha Golf Ball & Brass Dividers */}
                <g transform="translate(214 82)">
                    <circle cx="0" cy="0" r="28" fill="#fbf3de" stroke="currentColor" strokeWidth="2" />
                    <path
                        d="M-24 -8 Q0 -16 24 -8 M-26 0 Q0 -6 26 0 M-24 8 Q0 4 24 8 M-18 16 Q0 14 18 16"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        opacity="0.55"
                    />
                    <path
                        d="M-8 -24 Q-14 0 -8 24 M0 -26 Q-4 0 0 26 M8 -24 Q6 0 8 24 M16 -18 Q16 0 16 18"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="0.9"
                        opacity="0.55"
                    />
                    {/* Brass calipers / compass legs above */}
                    <circle cx="0" cy="-42" r="5" fill="#fbf3de" stroke="currentColor" strokeWidth="1.8" />
                    <line x1="-2" y1="-37" x2="-22" y2="-10" stroke="currentColor" strokeWidth="2" />
                    <line x1="2" y1="-37" x2="22" y2="-10" stroke="currentColor" strokeWidth="2" />
                </g>

                <text
                    x="140"
                    y="166"
                    textAnchor="middle"
                    fontFamily="serif"
                    fontSize="8"
                    fontStyle="italic"
                    fill="currentColor"
                    opacity="0.8"
                >
                    Fig. II. — 32,579 Courses · Bivariate Gaussian Aim Science
                </text>
            </svg>
        );
    }

    return (
        <svg
            viewBox="0 0 280 170"
            className="h-auto w-full max-w-[260px] text-[#1b140d]"
            role="img"
            aria-label="Woodcut engraving of Sentinel cast-iron telegraph switchboard and local wire relay"
        >
            <defs>
                <pattern
                    id="sn-hatch"
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                >
                    <line x1="0" y1="0" x2="0" y2="4" stroke="currentColor" strokeWidth="0.7" opacity="0.3" />
                </pattern>
            </defs>
            <ellipse cx="140" cy="146" rx="110" ry="12" fill="url(#sn-hatch)" />

            {/* Cast-iron tabletop switchboard console */}
            <path
                d="M40 52 L240 52 L252 134 L28 134 Z"
                fill="#fbf3de"
                stroke="currentColor"
                strokeWidth="2.2"
            />
            <path
                d="M46 58 L234 58 L244 128 L36 128 Z"
                fill="url(#sn-hatch)"
                stroke="currentColor"
                strokeWidth="1"
            />

            {/* Top telegraph insulators + brass coils */}
            {[74, 140, 206].map((cx) => (
                <g key={cx}>
                    <rect
                        x={cx - 8}
                        y="34"
                        width="16"
                        height="18"
                        rx="4"
                        fill="#fbf3de"
                        stroke="currentColor"
                        strokeWidth="1.6"
                    />
                    <line x1={cx - 8} y1="40" x2={cx + 8} y2="40" stroke="currentColor" strokeWidth="1" />
                    <line x1={cx - 8} y1="46" x2={cx + 8} y2="46" stroke="currentColor" strokeWidth="1" />
                    <circle cx={cx} cy="31" r="3" fill="#8f1d14" stroke="currentColor" strokeWidth="1.2" />
                </g>
            ))}
            <path
                d="M74 31 Q107 20 140 31 Q173 20 206 31"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
            />

            {/* 4 Knife-Switch Bays (WEB / HAP-IP / CLI / MCP) */}
            {[
                { x: 66, label: "WEB" },
                { x: 115, label: "HAP" },
                { x: 165, label: "CLI" },
                { x: 214, label: "MCP" },
            ].map((bay, i) => (
                <g key={bay.label}>
                    <rect
                        x={bay.x - 18}
                        y="68"
                        width="36"
                        height="48"
                        fill="#fbf3de"
                        stroke="currentColor"
                        strokeWidth="1.5"
                    />
                    <circle
                        cx={bay.x}
                        cy="77"
                        r="3.2"
                        fill={i % 2 === 0 ? "#214e34" : "#8f1d14"}
                        stroke="currentColor"
                        strokeWidth="1"
                    />
                    <line x1={bay.x} y1="86" x2={bay.x} y2="104" stroke="currentColor" strokeWidth="3.2" />
                    <rect x={bay.x - 7} y={i === 1 ? "96" : "86"} width="14" height="6" fill="#1b140d" />
                    <text
                        x={bay.x}
                        y="113"
                        textAnchor="middle"
                        fontFamily="monospace"
                        fontSize="6.5"
                        fontWeight="700"
                        fill="currentColor"
                    >
                        {bay.label}
                    </text>
                </g>
            ))}

            {/* Brass nameplate */}
            <rect
                x="62"
                y="132"
                width="156"
                height="12"
                fill="#8f1d14"
                stroke="currentColor"
                strokeWidth="1.2"
            />
            <text
                x="140"
                y="140.5"
                textAnchor="middle"
                fontFamily="monospace"
                fontSize="6.3"
                fontWeight="700"
                fill="#fbf3de"
                letterSpacing="0.8"
            >
                SINGLE RUST BINARY · LAN
            </text>

            <text
                x="140"
                y="166"
                textAnchor="middle"
                fontFamily="serif"
                fontSize="8"
                fontStyle="italic"
                fill="currentColor"
                opacity="0.8"
            >
                Fig. III. — Apache-2.0 Open Source · Zero Cloud Relay
            </text>
        </svg>
    );
}
