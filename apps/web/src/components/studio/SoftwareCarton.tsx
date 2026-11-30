"use client";

import type { ProductFrontmatter } from "@studio/contracts";
import type { CSSProperties } from "react";
import { PRODUCT_PACKAGE_META } from "@/components/studio/package-meta";

function MiniBarcode({ color = "currentColor" }: { color?: string }) {
    const bars = [2, 1, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 1, 3, 1, 2, 2, 1];
    let x = 0;
    return (
        <svg width="46" height="14" viewBox="0 0 46 14" aria-hidden="true" className="shrink-0 opacity-75">
            {bars.map((w, idx) => {
                const rect =
                    idx % 2 === 0 ? <rect key={idx} x={x} y="0" width={w} height="14" fill={color} /> : null;
                x += w + 0.75;
                return rect;
            })}
        </svg>
    );
}

/**
 * Studio-lit physical 3D software carton (rigid slipcase + spine + wraparound paper belly-band /
 * printed spec cover + foil seal + floor contact shadow).
 * Designed in the spirit of Teenage Engineering × Filson × classic NeXT / Pro Apps physical boxes:
 * modern, tactile, dry-witted, zero retro kitsch.
 */
export function SoftwareCarton({
    accentTheme,
    active = false,
    size = "shelf",
}: {
    accentTheme: ProductFrontmatter["accentTheme"];
    active?: boolean;
    size?: "shelf" | "dossier";
}) {
    const meta = PRODUCT_PACKAGE_META[accentTheme];

    const boxVars = (
        size === "dossier"
            ? { "--box-w": "196px", "--box-h": "256px", "--box-d": "38px" }
            : { "--box-w": "172px", "--box-h": "226px", "--box-d": "34px" }
    ) as CSSProperties;

    // Distinct tactile physical materials for each boxed edition
    const palette =
        accentTheme === "homeberry"
            ? {
                  // Matte charcoal rigid slipcase with warm cream archival belly-band & rosewood seal
                  bodyBg: "linear-gradient(160deg, #1d1c1d 0%, #121213 62%, #0c0c0d 100%)",
                  spineBg: "linear-gradient(180deg, #121112 0%, #09090a 100%)",
                  topBg: "#262527",
                  border: "rgba(237, 233, 223, 0.16)",
                  bandBg: "#efe9dc",
                  bandInk: "#161515",
                  bandMuted: "#655f57",
                  sealBg: "#b93d64",
                  sealInk: "#faf6f0",
                  spineAccent: "#d86e8f",
              }
            : accentTheme === "dispersion"
              ? {
                    // Filson deep field-pine rigid carton with crisp bone-white & stamped brass rangefinder lines
                    bodyBg: "linear-gradient(160deg, #1b3d2b 0%, #122a1e 60%, #0c1d14 100%)",
                    spineBg: "linear-gradient(180deg, #0f2419 0%, #091710 100%)",
                    topBg: "#234c36",
                    border: "rgba(142, 196, 162, 0.24)",
                    bandBg: "#12291d",
                    bandInk: "#efeae0",
                    bandMuted: "#8bb59b",
                    sealBg: "#c88d47",
                    sealInk: "#14120e",
                    spineAccent: "#8ec4a2",
                }
              : {
                    // Heavy industrial dark slate-olive hardware carton with machined brass label band
                    bodyBg: "linear-gradient(160deg, #1f221f 0%, #151715 62%, #0e100e 100%)",
                    spineBg: "linear-gradient(180deg, #131513 0%, #0a0b0a 100%)",
                    topBg: "#2a2e2a",
                    border: "rgba(207, 151, 84, 0.22)",
                    bandBg: "#1b1d19",
                    bandInk: "#ede8dd",
                    bandMuted: "#a49d8c",
                    sealBg: "#cf9754",
                    sealInk: "#13110d",
                    spineAccent: "#cf9754",
                };

    return (
        <div
            className="carton-scene relative flex flex-col items-center justify-center py-3 select-none"
            data-active={active ? "true" : "false"}
            style={boxVars}
        >
            <div className="carton-3d" data-active={active ? "true" : "false"}>
                {/* Top Box Edge (rigid lid lip) */}
                <div
                    aria-hidden="true"
                    className="carton-top rounded-t-[2px]"
                    style={{
                        background: palette.topBg,
                        border: `1px solid ${palette.border}`,
                        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.14)",
                    }}
                />

                {/* Left 3D Box Spine (rotated -90deg in 3D space) */}
                <div
                    aria-hidden="true"
                    className="carton-spine flex flex-col items-center justify-between py-3 px-1 rounded-l-[2px]"
                    style={{
                        background: palette.spineBg,
                        border: `1px solid ${palette.border}`,
                        boxShadow: "inset -4px 0 10px rgba(0,0,0,0.45)",
                    }}
                >
                    <span
                        className="h-2.5 w-2.5 rounded-[2px]"
                        style={{ backgroundColor: palette.spineAccent }}
                    />
                    <span
                        className="font-mono text-[8px] font-semibold uppercase tracking-[0.22em] text-[#ede9df]/80"
                        style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                    >
                        {meta.sku} · {accentTheme.toUpperCase()}
                    </span>
                    <span className="font-mono text-[7px] text-[#ede9df]/45">PA</span>
                </div>

                {/* Front Box Cover */}
                <div
                    className="carton-face flex flex-col justify-between overflow-hidden rounded-[3px]"
                    style={{
                        background: palette.bodyBg,
                        border: `1px solid ${palette.border}`,
                        boxShadow:
                            "inset 1px 0 0 rgba(255,255,255,0.14), inset 0 1px 0 rgba(255,255,255,0.16), 12px 18px 30px rgba(0,0,0,0.52)",
                    }}
                >
                    {/* Subtle directional studio light sheen */}
                    <div
                        aria-hidden="true"
                        className="carton-sheen pointer-events-none absolute inset-0 z-20"
                    />

                    {/* Top Supply Co. Header Strip */}
                    <div className="relative z-10 flex items-center justify-between gap-1.5 px-3 pt-3 pb-2">
                        <span className="truncate font-mono text-[7px] uppercase tracking-[0.14em] text-[#ede9df]/65">
                            M.F. MILLER
                        </span>
                        <span
                            className="shrink-0 whitespace-nowrap rounded-[2px] px-1.5 py-[2px] font-mono text-[6.5px] font-semibold uppercase tracking-[0.1em]"
                            style={{ backgroundColor: palette.sealBg, color: palette.sealInk }}
                        >
                            {meta.sealText}
                        </span>
                    </div>

                    {/* Product-Specific Printed Cover Graphic */}
                    <div className="relative z-10 flex flex-1 items-center justify-center px-3.5 py-1">
                        {accentTheme === "homeberry" ? (
                            <div className="flex w-full items-center justify-between border-y border-white/10 py-2.5">
                                <img
                                    src="/products/homeberry/symbol.svg"
                                    alt=""
                                    aria-hidden="true"
                                    width={28}
                                    height={28}
                                    className="rounded-[5px]"
                                />
                                <div className="text-right font-mono text-[7px] leading-relaxed tracking-[0.12em] text-[#ede9df]/65">
                                    <div>LOCAL SQLITE</div>
                                    <div>HBSYNC01 E2E</div>
                                </div>
                            </div>
                        ) : accentTheme === "dispersion" ? (
                            <svg viewBox="0 0 140 62" className="h-auto w-full opacity-90" aria-hidden="true">
                                {/* Subtle rangefinder survey grid + bivariate dispersion ellipses */}
                                <g stroke="#8ec4a2" strokeOpacity="0.16" strokeWidth="0.7">
                                    <line x1="0" y1="31" x2="140" y2="31" strokeDasharray="2 2" />
                                    <line x1="70" y1="2" x2="70" y2="60" strokeDasharray="2 2" />
                                </g>
                                <g transform="translate(70 31) rotate(-14)">
                                    <ellipse
                                        cx="0"
                                        cy="0"
                                        rx="46"
                                        ry="21"
                                        fill="none"
                                        stroke="#cf9754"
                                        strokeOpacity="0.7"
                                        strokeWidth="0.9"
                                        strokeDasharray="3 2.5"
                                    />
                                    <ellipse
                                        cx="0"
                                        cy="0"
                                        rx="28"
                                        ry="13"
                                        fill="#74a988"
                                        fillOpacity="0.14"
                                        stroke="#8ec4a2"
                                        strokeOpacity="0.9"
                                        strokeWidth="1"
                                    />
                                    <ellipse
                                        cx="0"
                                        cy="0"
                                        rx="12"
                                        ry="6"
                                        fill="none"
                                        stroke="#ede9df"
                                        strokeOpacity="0.85"
                                        strokeWidth="1"
                                    />
                                </g>
                                <circle cx="70" cy="31" r="2.2" fill="#cf9754" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 140 62" className="h-auto w-full opacity-90" aria-hidden="true">
                                {/* Clean industrial control-plane bus schematic */}
                                <rect
                                    x="4"
                                    y="8"
                                    width="132"
                                    height="46"
                                    rx="3"
                                    fill="rgba(0,0,0,0.28)"
                                    stroke="#cf9754"
                                    strokeOpacity="0.34"
                                    strokeWidth="0.9"
                                />
                                <line
                                    x1="16"
                                    y1="31"
                                    x2="124"
                                    y2="31"
                                    stroke="#cf9754"
                                    strokeOpacity="0.5"
                                    strokeWidth="1"
                                />
                                {[28, 56, 84, 112].map((cx, idx) => (
                                    <g key={cx}>
                                        <circle
                                            cx={cx}
                                            cy="31"
                                            r="5"
                                            fill="#141614"
                                            stroke={idx === 1 ? "#cf9754" : "#ede9df"}
                                            strokeOpacity={idx === 1 ? 0.95 : 0.45}
                                            strokeWidth="1.1"
                                        />
                                        <circle
                                            cx={cx}
                                            cy="31"
                                            r="1.8"
                                            fill={idx === 1 ? "#cf9754" : "#74a988"}
                                        />
                                    </g>
                                ))}
                                <text
                                    x="12"
                                    y="20"
                                    fill="#a49d8c"
                                    fontSize="6.5"
                                    fontFamily="var(--font-mono)"
                                    letterSpacing="1"
                                >
                                    HAP-IP · MCP · CLI
                                </text>
                                <text
                                    x="12"
                                    y="48"
                                    fill="#cf9754"
                                    fontSize="6.5"
                                    fontFamily="var(--font-mono)"
                                    letterSpacing="1"
                                >
                                    LOCAL LAN BUS
                                </text>
                            </svg>
                        )}
                    </div>

                    {/* Printed Wraparound Belly-Band / Lower Specification Label */}
                    <div
                        className="relative z-10 px-3.5 py-3"
                        style={{
                            backgroundColor: palette.bandBg,
                            color: palette.bandInk,
                            borderTop: `1px solid ${palette.border}`,
                        }}
                    >
                        <div className="flex items-baseline justify-between gap-1">
                            <span
                                className="font-mono text-[7px] font-semibold uppercase tracking-[0.14em]"
                                style={{ color: palette.bandMuted }}
                            >
                                {meta.sku} · {meta.lot}
                            </span>
                            <span
                                className="font-mono text-[6.5px] uppercase tracking-[0.1em]"
                                style={{ color: palette.bandMuted }}
                            >
                                PA
                            </span>
                        </div>

                        <div className="mt-1 font-editorial text-[1.15rem] font-semibold leading-none tracking-[-0.03em] capitalize">
                            {accentTheme}
                        </div>
                        <div
                            className="mt-0.5 text-[9.5px] font-medium leading-tight"
                            style={{ color: palette.bandMuted }}
                        >
                            {meta.boxLabel}
                        </div>

                        <div
                            className="mt-2.5 flex items-end justify-between border-t pt-2"
                            style={{
                                borderColor:
                                    accentTheme === "homeberry"
                                        ? "rgba(22, 21, 21, 0.14)"
                                        : "rgba(237, 233, 223, 0.12)",
                            }}
                        >
                            <div
                                className="font-mono text-[6.5px] leading-tight uppercase tracking-[0.08em]"
                                style={{ color: palette.bandMuted }}
                            >
                                <div>{meta.medium}</div>
                                <div className="mt-0.5">{meta.netContents}</div>
                            </div>
                            <MiniBarcode color={palette.bandInk} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Grounded Physical Contact Shadow on Shelf */}
            <div
                aria-hidden="true"
                className="carton-shadow pointer-events-none mt-2 h-3.5 w-[164px] rounded-full bg-black/70 blur-[7px] opacity-75"
            />
        </div>
    );
}
