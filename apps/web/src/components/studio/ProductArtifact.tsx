"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import { useId, useState } from "react";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";
import { getVerifiedQrSpec } from "@/components/studio/QrCode";
import { playDetentClick } from "@/lib/detent-audio";

const DISPERSION_SHOTS = [
    { readout: "162 YD · −8 L", dotX: -4, dotY: -2, pinX: 5, pinY: 1, rot: -18 },
    { readout: "110 YD · PEBBLE #7", dotX: -1, dotY: -5, pinX: 2, pinY: -2, rot: -8 },
    { readout: "258 YD · +4 R", dotX: 5, dotY: -3, pinX: -2, pinY: 2, rot: 14 },
] as const;

const SENTINEL_KEYS = [
    { x: 56, label: "WEB", led: "#74a988", cls: "artifact-led-a", status: "WEB CONSOLE · LAN" },
    { x: 110, label: "HAP-IP", led: "#cf9754", cls: "artifact-led-b", status: "HAP-IP BRIDGE OK" },
    { x: 164, label: "CLI", led: "#74a988", cls: "artifact-led-c", status: "CLI · LOCAL ONLY" },
    { x: 218, label: "MCP", led: "#cf9754", cls: "artifact-led-a", status: "MCP · READ-ONLY" },
] as const;

/**
 * Abstract, bespoke physical industrial objects for M.F. Miller Supply Co.
 * Each software product is represented as a clever, modern physical artifact—not a generic box:
 * - Homeberry (MFM-001): Anodized magnetic family data cartridge / pocket vault with clickable shutter latch
 * - Dispersion (MFM-002): Filson pine & knurled-brass field optical rangefinder with clickable focus dial
 * - Sentinel (MFM-003): Low-profile CNC-louvered desktop LAN control deck with clickable hardware switches
 */
export function ProductArtifact({
    accentTheme,
    website,
    active = false,
}: {
    accentTheme: ProductFrontmatter["accentTheme"];
    website?: string;
    active?: boolean;
}) {
    const uid = useId().replace(/:/g, "");
    const meta = PRODUCT_PACKAGE_META[accentTheme];
    const qrSpec = getVerifiedQrSpec(website);

    // Subtle interactive hardware Easter egg states
    const [cartridgeUnlocked, setCartridgeUnlocked] = useState(false);
    const [shotIndex, setShotIndex] = useState(0);
    const [sentinelStatus, setSentinelStatus] = useState<string>("ZERO CLOUD RELAY");
    const [activeKeys, setActiveKeys] = useState<Record<string, boolean>>({
        WEB: true,
        "HAP-IP": true,
        CLI: true,
        MCP: true,
    });

    const currentShot = DISPERSION_SHOTS[shotIndex % DISPERSION_SHOTS.length] ?? DISPERSION_SHOTS[0];

    return (
        <div
            className="artifact-stage relative mx-auto flex w-full max-w-[276px] flex-col items-center justify-center py-2 select-none"
            data-active={active ? "true" : "false"}
        >
            <div className="artifact-object relative w-full">
                {accentTheme === "homeberry" ? (
                    /* MFM-001 HOMEBERRY — Matte Anodized Magnetic Data Cartridge / Pocket Vault */
                    <svg
                        viewBox="0 0 280 186"
                        className="block h-auto w-full overflow-visible"
                        role="img"
                        aria-label="Homeberry MFM-001 anodized family data cartridge"
                    >
                        <defs>
                            <linearGradient id={`hb-shell-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#262527" />
                                <stop offset="55%" stopColor="#171718" />
                                <stop offset="100%" stopColor="#0e0e0f" />
                            </linearGradient>
                            <linearGradient id={`hb-shutter-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#2a292b" />
                                <stop offset="50%" stopColor="#3c3a3e" />
                                <stop offset="100%" stopColor="#201f21" />
                            </linearGradient>
                            <radialGradient id={`hb-window-${uid}`} cx="50%" cy="50%" r="60%">
                                <stop offset="0%" stopColor="#26181f" />
                                <stop offset="100%" stopColor="#0d0b0d" />
                            </radialGradient>
                        </defs>

                        {/* 3D thickness edge (bottom & right machined bevel) */}
                        <path
                            d="M24 28 L244 28 Q260 28 260 44 L260 156 Q260 170 246 170 L38 170 Q24 170 24 156 Z"
                            fill="#09090a"
                            stroke="rgba(237,233,223,0.12)"
                            strokeWidth="1"
                        />

                        {/* Main chamfered cartridge shell (top-left keyed notch like physical media) */}
                        <path
                            d="M36 20 L240 20 Q254 20 254 34 L254 148 Q254 162 240 162 L32 162 Q18 162 18 148 L18 38 Z"
                            fill={`url(#hb-shell-${uid})`}
                            stroke="rgba(237,233,223,0.18)"
                            strokeWidth="1.15"
                        />
                        {/* Top specular rim highlight */}
                        <line
                            x1="40"
                            y1="21.2"
                            x2="238"
                            y2="21.2"
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1"
                        />

                        {/* Right-edge tactile grip ribs */}
                        <g stroke="rgba(237,233,223,0.16)" strokeWidth="1.2">
                            {[42, 48, 54, 60, 66, 72].map((y) => (
                                <line key={y} x1="242" y1={y} x2="250" y2={y} />
                            ))}
                        </g>

                        {/* Brushed metal top sliding shutter tab (clickable Easter egg latch) */}
                        <g
                            onClick={(e) => {
                                e.stopPropagation();
                                setCartridgeUnlocked((prev) => !prev);
                                playDetentClick("latch");
                            }}
                            style={{
                                cursor: "pointer",
                                transform: cartridgeUnlocked ? "translateX(6px)" : "translateX(0px)",
                                transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
                            }}
                        >
                            <title>Slide cartridge shutter latch</title>
                            <rect
                                x="156"
                                y="20"
                                width="68"
                                height="18"
                                rx="2"
                                fill={`url(#hb-shutter-${uid})`}
                                stroke={
                                    cartridgeUnlocked ? "rgba(116,169,136,0.55)" : "rgba(237,233,223,0.2)"
                                }
                                strokeWidth="0.9"
                            />
                            <circle
                                cx="166"
                                cy="29"
                                r="2.2"
                                fill={cartridgeUnlocked ? "#74a988" : "#d86e8f"}
                                className="artifact-led-a"
                            />
                            <text
                                x="174"
                                y="31.5"
                                fill="#ede9df"
                                fillOpacity="0.88"
                                fontSize="6.5"
                                fontFamily="var(--font-mono)"
                                letterSpacing="1"
                            >
                                {cartridgeUnlocked ? "OWNED" : "LOCKED"}
                            </text>
                        </g>

                        {/* Recessed magnetic sync reel window */}
                        <rect
                            x="32"
                            y="40"
                            width="202"
                            height="46"
                            rx="6"
                            fill={`url(#hb-window-${uid})`}
                            stroke="rgba(237,233,223,0.14)"
                            strokeWidth="1"
                        />
                        {/* Sync tape ribbon connecting both reels */}
                        <line
                            x1="78"
                            y1="63"
                            x2="188"
                            y2="63"
                            stroke="#d86e8f"
                            strokeOpacity="0.58"
                            strokeWidth="1.5"
                            strokeDasharray="3 2.5"
                            className="artifact-crdt-flow"
                        />
                        {/* Left reel (Mac / SQLite) */}
                        <g className="artifact-reel-left" transform="translate(78 63)">
                            <circle r="15" fill="#161416" stroke="rgba(237,233,223,0.28)" strokeWidth="1.1" />
                            <circle
                                r="10.5"
                                fill="none"
                                stroke="#d86e8f"
                                strokeOpacity="0.55"
                                strokeWidth="1"
                            />
                            <circle
                                r="4"
                                fill="#2a2729"
                                stroke="#ede9df"
                                strokeOpacity="0.45"
                                strokeWidth="0.9"
                            />
                            <line
                                x1="-8"
                                y1="0"
                                x2="-4"
                                y2="0"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="4"
                                y1="0"
                                x2="8"
                                y2="0"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="-8"
                                x2="0"
                                y2="-4"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="4"
                                x2="0"
                                y2="8"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                        </g>
                        {/* Center status bridge pill */}
                        <rect
                            x="110"
                            y="55"
                            width="46"
                            height="16"
                            rx="3"
                            fill="#121012"
                            stroke="rgba(216,110,143,0.45)"
                            strokeWidth="0.9"
                        />
                        <text
                            x="133"
                            y="65.5"
                            textAnchor="middle"
                            fill="#e89ab2"
                            fontSize="6.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.9"
                        >
                            CRDT
                        </text>
                        {/* Right reel (iPhone / E2E) */}
                        <g className="artifact-reel-right" transform="translate(188 63)">
                            <circle r="15" fill="#161416" stroke="rgba(237,233,223,0.28)" strokeWidth="1.1" />
                            <circle
                                r="10.5"
                                fill="none"
                                stroke="#cf9754"
                                strokeOpacity="0.55"
                                strokeWidth="1"
                            />
                            <circle
                                r="4"
                                fill="#2a2729"
                                stroke="#ede9df"
                                strokeOpacity="0.45"
                                strokeWidth="0.9"
                            />
                            <line
                                x1="-8"
                                y1="0"
                                x2="-4"
                                y2="0"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="4"
                                y1="0"
                                x2="8"
                                y2="0"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="-8"
                                x2="0"
                                y2="-4"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                            <line
                                x1="0"
                                y1="4"
                                x2="0"
                                y2="8"
                                stroke="#ede9df"
                                strokeOpacity="0.5"
                                strokeWidth="1"
                            />
                        </g>

                        {/* Molded Archival Cream Cartridge Label */}
                        <rect
                            x="32"
                            y="95"
                            width="202"
                            height="56"
                            rx="4"
                            fill="#efe9dc"
                            stroke="rgba(0,0,0,0.25)"
                            strokeWidth="0.8"
                        />
                        {/* Rosewood accent bar on left of archival label */}
                        <rect x="32" y="95" width="6" height="56" rx="2" fill="#b93d64" />

                        <text
                            x="47"
                            y="110"
                            fill="#6b655c"
                            fontSize="7"
                            fontWeight="600"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1.1"
                        >
                            {meta.sku} · FAMILY VAULT
                        </text>
                        <text
                            x="47"
                            y="129"
                            fill="#161515"
                            fontSize="16"
                            fontWeight="700"
                            fontFamily="var(--font-sans)"
                            letterSpacing="-0.5"
                        >
                            Homeberry
                        </text>
                        <text
                            x="47"
                            y="142"
                            fill={cartridgeUnlocked ? "#1b4330" : "#6b655c"}
                            fontSize={cartridgeUnlocked ? "5.8" : "6.6"}
                            fontWeight={cartridgeUnlocked ? "700" : "400"}
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.55"
                        >
                            {cartridgeUnlocked ? "YOUR FILES · NEVER OUR CLOUD" : "LOCAL SQLITE · CRDT"}
                        </text>

                        {/* Real ISO-18004 scannable QR code printed on right side of cartridge label */}
                        {qrSpec ? (
                            <svg
                                x="184"
                                y="101"
                                width="44"
                                height="44"
                                viewBox={qrSpec.viewBox}
                                shapeRendering="crispEdges"
                            >
                                <rect width="100%" height="100%" fill="#f7f3ea" />
                                <path d={qrSpec.path} stroke="#161515" strokeWidth="1" />
                            </svg>
                        ) : null}
                    </svg>
                ) : accentTheme === "dispersion" ? (
                    /* MFM-002 DISPERSION — Filson Field-Pine & Knurled Brass Optical Rangefinder */
                    <svg
                        viewBox="0 0 280 186"
                        className="block h-auto w-full overflow-visible"
                        role="img"
                        aria-label="Dispersion MFM-002 field optical rangefinder instrument"
                    >
                        <defs>
                            <linearGradient id={`dp-body-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#1e4430" />
                                <stop offset="55%" stopColor="#132d1f" />
                                <stop offset="100%" stopColor="#0c1d14" />
                            </linearGradient>
                            <linearGradient id={`dp-brass-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#e2b473" />
                                <stop offset="48%" stopColor="#b87e3c" />
                                <stop offset="100%" stopColor="#7a5122" />
                            </linearGradient>
                            <radialGradient id={`dp-lens-${uid}`} cx="38%" cy="34%" r="68%">
                                <stop offset="0%" stopColor="#1b3c2d" />
                                <stop offset="55%" stopColor="#0b1a13" />
                                <stop offset="100%" stopColor="#060c09" />
                            </radialGradient>
                        </defs>

                        {/* Top machined knurled rangefinder focus wheel (clickable Easter egg dial) */}
                        <g
                            onClick={(e) => {
                                e.stopPropagation();
                                setShotIndex((prev) => (prev + 1) % DISPERSION_SHOTS.length);
                                playDetentClick("dial");
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            <title>Click knurled brass dial to cycle rangefinder shot</title>
                            <rect
                                x="58"
                                y="16"
                                width="46"
                                height="10"
                                rx="2.5"
                                fill={`url(#dp-brass-${uid})`}
                            />
                            <g stroke="#2a1c0b" strokeOpacity="0.45" strokeWidth="1">
                                {[64, 70, 76, 82, 88, 94, 100].map((x) => (
                                    <line key={x} x1={x} y1="16" x2={x} y2="26" />
                                ))}
                            </g>
                        </g>

                        {/* Right shutter release / trigger button */}
                        <rect
                            x="196"
                            y="18"
                            width="26"
                            height="8"
                            rx="2"
                            fill="#224c36"
                            stroke="rgba(142,196,162,0.35)"
                            strokeWidth="0.9"
                        />

                        {/* 3D depth rim */}
                        <rect
                            x="20"
                            y="31"
                            width="244"
                            height="136"
                            rx="14"
                            fill="#07120c"
                            stroke="rgba(142,196,162,0.12)"
                            strokeWidth="1"
                        />

                        {/* Main Field-Pine Anodized Instrument Chassis */}
                        <rect
                            x="16"
                            y="24"
                            width="244"
                            height="136"
                            rx="14"
                            fill={`url(#dp-body-${uid})`}
                            stroke="rgba(142,196,162,0.28)"
                            strokeWidth="1.2"
                        />
                        <line
                            x1="34"
                            y1="25.2"
                            x2="242"
                            y2="25.2"
                            stroke="rgba(255,255,255,0.18)"
                            strokeWidth="1"
                        />

                        {/* Corner recessed hex screws */}
                        {(
                            [
                                [28, 36],
                                [248, 36],
                                [28, 148],
                                [248, 148],
                            ] as const
                        ).map(([cx, cy]) => (
                            <g key={`${cx}-${cy}`}>
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r="3"
                                    fill="#0c1c13"
                                    stroke="rgba(237,233,223,0.22)"
                                    strokeWidth="0.8"
                                />
                                <line
                                    x1={cx - 1.5}
                                    y1={cy}
                                    x2={cx + 1.5}
                                    y2={cy}
                                    stroke="rgba(237,233,223,0.35)"
                                    strokeWidth="0.7"
                                />
                            </g>
                        ))}

                        {/* Machined Knurled Brass Optical Lens Assembly (also clickable to cycle shot) */}
                        <g
                            transform="translate(88 92)"
                            onClick={(e) => {
                                e.stopPropagation();
                                setShotIndex((prev) => (prev + 1) % DISPERSION_SHOTS.length);
                                playDetentClick("dial");
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            <title>Cycle rangefinder optic target</title>
                            {/* Outer brass knurled bezel */}
                            <circle r="48" fill={`url(#dp-brass-${uid})`} />
                            <circle r="44" fill="#0f1f16" stroke="#09130d" strokeWidth="1.5" />
                            {/* Deep coated optical glass lens */}
                            <circle
                                r="39"
                                fill={`url(#dp-lens-${uid})`}
                                stroke="rgba(142,196,162,0.32)"
                                strokeWidth="1"
                            />
                            {/* Optical reticle crosshairs & bivariate ellipses inside lens */}
                            <g className="artifact-reticle">
                                <line
                                    x1="-32"
                                    y1="0"
                                    x2="32"
                                    y2="0"
                                    stroke="#8ec4a2"
                                    strokeOpacity="0.22"
                                    strokeWidth="0.7"
                                />
                                <line
                                    x1="0"
                                    y1="-32"
                                    x2="0"
                                    y2="32"
                                    stroke="#8ec4a2"
                                    strokeOpacity="0.22"
                                    strokeWidth="0.7"
                                />
                                <g transform={`rotate(${currentShot.rot})`}>
                                    <ellipse
                                        cx="0"
                                        cy="0"
                                        rx="25"
                                        ry="14"
                                        fill="none"
                                        stroke="#cf9754"
                                        strokeOpacity="0.78"
                                        strokeWidth="1"
                                        strokeDasharray="3 2"
                                    />
                                    <ellipse
                                        cx="0"
                                        cy="0"
                                        rx="14"
                                        ry="8"
                                        fill="#74a988"
                                        fillOpacity="0.16"
                                        stroke="#8ec4a2"
                                        strokeOpacity="0.92"
                                        strokeWidth="1.1"
                                    />
                                </g>
                                <circle
                                    cx={currentShot.dotX}
                                    cy={currentShot.dotY}
                                    r="2.2"
                                    fill="#cf9754"
                                    className="artifact-led-b"
                                />
                                <circle cx={currentShot.pinX} cy={currentShot.pinY} r="1.6" fill="#ede9df" />
                            </g>
                            {/* Coated glass specular arc */}
                            <path
                                d="M-24 -22 A32 32 0 0 1 18 -27"
                                fill="none"
                                stroke="#ffffff"
                                strokeOpacity="0.22"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                        </g>

                        {/* Right Brushed Spec Plate & Rangefinder Readout */}
                        <rect
                            x="148"
                            y="40"
                            width="94"
                            height="104"
                            rx="6"
                            fill="#0d1e15"
                            stroke="rgba(142,196,162,0.2)"
                            strokeWidth="0.9"
                        />
                        <text
                            x="158"
                            y="55"
                            fill="#cf9754"
                            fontSize="7"
                            fontWeight="600"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1.2"
                        >
                            {meta.sku} · OPTIC
                        </text>
                        <text
                            x="158"
                            y="73"
                            fill="#ede9df"
                            fontSize="14"
                            fontWeight="700"
                            fontFamily="var(--font-sans)"
                            letterSpacing="-0.4"
                        >
                            Dispersion
                        </text>
                        <line
                            x1="158"
                            y1="82"
                            x2="232"
                            y2="82"
                            stroke="rgba(237,233,223,0.12)"
                            strokeWidth="0.8"
                        />
                        {/* Mini rangefinder vernier scale + real QR tag */}
                        <text x="156" y="95" fill="#8ec4a2" fontSize="6.4" fontFamily="var(--font-mono)">
                            {currentShot.readout}
                        </text>
                        <text
                            x="156"
                            y="112"
                            fill="#8bb59b"
                            fontSize="6.2"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.5"
                        >
                            RUST CORE
                        </text>
                        <text
                            x="156"
                            y="123"
                            fill="#8bb59b"
                            fontSize="6.2"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.5"
                        >
                            SWIFT 6
                        </text>
                        <text
                            x="156"
                            y="135"
                            fill="#cf9754"
                            fontSize="6.2"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.6"
                        >
                            ATLAS V2
                        </text>
                        {qrSpec ? (
                            <svg
                                x="198"
                                y="101"
                                width="38"
                                height="38"
                                viewBox={qrSpec.viewBox}
                                shapeRendering="crispEdges"
                            >
                                <rect width="100%" height="100%" fill="#f2eee5" />
                                <path d={qrSpec.path} stroke="#0c1d14" strokeWidth="1" />
                            </svg>
                        ) : null}
                    </svg>
                ) : (
                    /* MFM-003 SENTINEL — CNC-Louvered Brushed-Slate Desktop LAN Control Module */
                    <svg
                        viewBox="0 0 280 186"
                        className="block h-auto w-full overflow-visible"
                        role="img"
                        aria-label="Sentinel MFM-003 local LAN hardware control deck"
                    >
                        <defs>
                            <linearGradient id={`sn-slab-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#262925" />
                                <stop offset="55%" stopColor="#181a18" />
                                <stop offset="100%" stopColor="#0f110f" />
                            </linearGradient>
                            <linearGradient id={`sn-plate-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#121412" />
                                <stop offset="100%" stopColor="#171916" />
                            </linearGradient>
                        </defs>

                        {/* Machined rubber feet underneath deck */}
                        <rect x="34" y="160" width="26" height="6" rx="2" fill="#080908" />
                        <rect x="220" y="160" width="26" height="6" rx="2" fill="#080908" />

                        {/* 3D lower slab depth */}
                        <rect
                            x="20"
                            y="34"
                            width="244"
                            height="130"
                            rx="10"
                            fill="#090a09"
                            stroke="rgba(237,233,223,0.11)"
                            strokeWidth="1"
                        />

                        {/* Main Anodized Gunmetal Desktop Deck */}
                        <rect
                            x="16"
                            y="26"
                            width="244"
                            height="130"
                            rx="10"
                            fill={`url(#sn-slab-${uid})`}
                            stroke="rgba(237,233,223,0.18)"
                            strokeWidth="1.2"
                        />
                        <line
                            x1="28"
                            y1="27.2"
                            x2="248"
                            y2="27.2"
                            stroke="rgba(255,255,255,0.18)"
                            strokeWidth="1"
                        />

                        {/* Top CNC Ventilation Louver Array (Braun / Teenage Engineering industrial grid) */}
                        <g fill="#0b0c0b" stroke="rgba(237,233,223,0.08)" strokeWidth="0.5">
                            {[0, 1, 2].map((row) =>
                                [0, 1, 2, 3, 4, 5, 6, 7].map((col) => (
                                    <rect
                                        key={`${row}-${col}`}
                                        x={30 + col * 18}
                                        y={38 + row * 7}
                                        width="12"
                                        height="3.2"
                                        rx="1.5"
                                    />
                                )),
                            )}
                        </g>

                        {/* Top-right stamped LAN-ONLY brass status plate (clickable Easter egg) */}
                        <g
                            onClick={(e) => {
                                e.stopPropagation();
                                setSentinelStatus((prev) =>
                                    prev === "LOCAL SUBNET ONLY" ? "ZERO CLOUD RELAY" : "LOCAL SUBNET ONLY",
                                );
                                playDetentClick("switch");
                            }}
                            style={{ cursor: "pointer" }}
                        >
                            <title>Local LAN control plane</title>
                            <rect x="184" y="37" width="62" height="19" rx="3" fill="#cf9754" />
                            <text
                                x="215"
                                y="49.5"
                                textAnchor="middle"
                                fill="#12100c"
                                fontSize="7"
                                fontWeight="700"
                                fontFamily="var(--font-mono)"
                                letterSpacing="1"
                            >
                                LAN ONLY
                            </text>
                        </g>

                        {/* Middle Recessed Control Switch Strip (4 Clickable Hardware Modules) */}
                        <rect
                            x="28"
                            y="68"
                            width="220"
                            height="44"
                            rx="6"
                            fill={`url(#sn-plate-${uid})`}
                            stroke="rgba(237,233,223,0.12)"
                            strokeWidth="0.9"
                        />
                        {SENTINEL_KEYS.map((sw) => {
                            const isLit = activeKeys[sw.label] ?? true;
                            return (
                                <g
                                    key={sw.label}
                                    transform={`translate(${sw.x} 86)`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveKeys((prev) => ({
                                            ...prev,
                                            [sw.label]: !(prev[sw.label] ?? true),
                                        }));
                                        setSentinelStatus(sw.status);
                                        playDetentClick("switch");
                                    }}
                                    style={{ cursor: "pointer" }}
                                >
                                    <title>{`Toggle ${sw.label} hardware switch`}</title>
                                    {/* Recessed tactile switch housing */}
                                    <rect
                                        x="-18"
                                        y="-12"
                                        width="36"
                                        height="24"
                                        rx="4"
                                        fill={isLit ? "#1c1f1c" : "#111311"}
                                        stroke={isLit ? "rgba(237,233,223,0.2)" : "rgba(237,233,223,0.08)"}
                                        strokeWidth="0.9"
                                    />
                                    {/* Subtle status LED pip */}
                                    <circle
                                        cx="0"
                                        cy="-5"
                                        r="2.2"
                                        fill={isLit ? sw.led : "#3a3e3a"}
                                        className={isLit ? sw.cls : undefined}
                                    />
                                    <text
                                        x="0"
                                        y="7"
                                        textAnchor="middle"
                                        fill="#ede9df"
                                        fillOpacity={isLit ? "0.86" : "0.42"}
                                        fontSize="6.3"
                                        fontFamily="var(--font-mono)"
                                        letterSpacing="0.8"
                                    >
                                        {sw.label}
                                    </text>
                                </g>
                            );
                        })}

                        {/* Bottom Silk-Screened Serial & Spec Bar */}
                        <text
                            x="30"
                            y="130"
                            fill="#cf9754"
                            fontSize="7"
                            fontWeight="600"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1.2"
                        >
                            {meta.sku} · CONTROL PLANE
                        </text>
                        <text
                            x="30"
                            y="146"
                            fill="#ede9df"
                            fontSize="14.5"
                            fontWeight="700"
                            fontFamily="var(--font-sans)"
                            letterSpacing="-0.4"
                        >
                            Sentinel
                        </text>
                        <text
                            x="246"
                            y="145"
                            textAnchor="end"
                            fill="#9fa39b"
                            fontSize="6.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="0.7"
                        >
                            {sentinelStatus}
                        </text>
                    </svg>
                )}
            </div>

            {/* Grounded Physical Studio Contact Shadow */}
            <div
                aria-hidden="true"
                className="artifact-shadow pointer-events-none -mt-1 h-3.5 w-[210px] rounded-full bg-black/75 blur-[8px] opacity-75"
            />
        </div>
    );
}
