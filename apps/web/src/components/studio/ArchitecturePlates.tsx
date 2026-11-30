import type { ProductFrontmatter } from "@studio/contracts";

/**
 * Technical schematic plates representing each product's verified architecture.
 * Used intentionally where authentic application screenshots are not yet staged,
 * avoiding fabricated mockups while communicating real systems structure.
 */
export function ProductArchitecturePlate({
    accentTheme,
    compact = false,
}: {
    accentTheme: ProductFrontmatter["accentTheme"];
    compact?: boolean;
}) {
    if (accentTheme === "homeberry") {
        return (
            <figure className="overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
                <svg
                    viewBox="0 0 560 230"
                    className={`w-full ${compact ? "h-auto max-h-52" : "h-auto"} block`}
                    role="img"
                    aria-label="Homeberry local-first architecture schematic: Swift 6 Apple devices backed by local SQLite and Rust core, syncing over local Wi-Fi or optional Homeberry Hub and zero-knowledge relay"
                >
                    <rect width="560" height="230" fill="var(--viz-canvas)" />
                    <g stroke="var(--viz-grid)" strokeWidth="0.8">
                        <line x1="0" y1="58" x2="560" y2="58" />
                        <line x1="0" y1="116" x2="560" y2="116" />
                        <line x1="0" y1="174" x2="560" y2="174" />
                        <line x1="140" y1="0" x2="140" y2="230" />
                        <line x1="280" y1="0" x2="280" y2="230" />
                        <line x1="420" y1="0" x2="420" y2="230" />
                    </g>

                    {/* Device nodes */}
                    <rect
                        x="28"
                        y="34"
                        width="142"
                        height="162"
                        rx="4"
                        fill="var(--surface)"
                        stroke="var(--product-homeberry)"
                        strokeWidth="1.5"
                    />
                    <text
                        x="42"
                        y="56"
                        fill="var(--product-homeberry)"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                    >
                        APPLE DEVICES
                    </text>
                    <text x="42" y="76" fill="var(--ink)" fontSize="13" fontFamily="var(--font-serif)">
                        iPhone · iPad · Mac
                    </text>
                    <rect
                        x="42"
                        y="92"
                        width="114"
                        height="32"
                        rx="2"
                        fill="var(--product-homeberry-soft)"
                        stroke="var(--border)"
                    />
                    <text x="50" y="112" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                        Swift 6 Native UI
                    </text>
                    <rect
                        x="42"
                        y="134"
                        width="114"
                        height="46"
                        rx="2"
                        fill="var(--bg)"
                        stroke="var(--border-strong)"
                    />
                    <text x="50" y="153" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                        Rust CRDT + SQLite
                    </text>
                    <text x="50" y="168" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
                        Vision OCR · Markdown
                    </text>

                    {/* Encrypted local link */}
                    <line
                        x1="170"
                        y1="115"
                        x2="238"
                        y2="115"
                        stroke="var(--product-homeberry)"
                        strokeWidth="1.5"
                        strokeDasharray="4 3"
                    />
                    <text
                        x="175"
                        y="106"
                        fill="var(--ink-muted)"
                        fontSize="8.5"
                        fontFamily="var(--font-mono)"
                    >
                        LAN / E2EE
                    </text>

                    {/* Optional Homeberry Hub */}
                    <rect
                        x="238"
                        y="54"
                        width="144"
                        height="122"
                        rx="4"
                        fill="var(--surface)"
                        stroke="var(--border-strong)"
                        strokeWidth="1.3"
                    />
                    <text x="252" y="76" fill="var(--ink-muted)" fontSize="9.5" fontFamily="var(--font-mono)">
                        OPTIONAL HUB
                    </text>
                    <text x="252" y="96" fill="var(--ink)" fontSize="13" fontFamily="var(--font-serif)">
                        Homeberry Hub
                    </text>
                    <text
                        x="252"
                        y="118"
                        fill="var(--ink-secondary)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        Single Rust binary
                    </text>
                    <text
                        x="252"
                        y="135"
                        fill="var(--ink-secondary)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        SQLite WAL backups
                    </text>
                    <text
                        x="252"
                        y="152"
                        fill="var(--ink-secondary)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        Pinned TLS certs
                    </text>

                    {/* Zero-knowledge MIT relay */}
                    <line
                        x1="382"
                        y1="115"
                        x2="424"
                        y2="115"
                        stroke="var(--copper-border)"
                        strokeWidth="1.5"
                    />
                    <rect
                        x="424"
                        y="68"
                        width="110"
                        height="94"
                        rx="4"
                        fill="var(--surface)"
                        stroke="var(--copper-border)"
                        strokeWidth="1.3"
                    />
                    <text x="436" y="89" fill="var(--copper)" fontSize="9" fontFamily="var(--font-mono)">
                        MIT OPEN WORK
                    </text>
                    <text x="436" y="108" fill="var(--ink)" fontSize="11.5" fontFamily="var(--font-serif)">
                        homeberry-relay
                    </text>
                    <text
                        x="436"
                        y="128"
                        fill="var(--ink-muted)"
                        fontSize="8.8"
                        fontFamily="var(--font-mono)"
                    >
                        Outer TLS only
                    </text>
                    <text
                        x="436"
                        y="143"
                        fill="var(--ink-muted)"
                        fontSize="8.8"
                        fontFamily="var(--font-mono)"
                    >
                        Zero plaintext
                    </text>
                </svg>
                <figcaption className="flex items-center justify-between border-t border-border px-3.5 py-2 font-mono text-[0.68rem] text-ink-muted">
                    <span>FIG 01 · HOMEBERRY LOCAL-FIRST STORAGE &amp; SYNC</span>
                    <span>SCHEMATIC PLATE</span>
                </figcaption>
            </figure>
        );
    }

    if (accentTheme === "dispersion") {
        return (
            <figure className="overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
                <svg
                    viewBox="0 0 560 230"
                    className={`w-full ${compact ? "h-auto max-h-52" : "h-auto"} block`}
                    role="img"
                    aria-label="Dispersion bivariate Gaussian confidence ellipses overlaid on a putting green with water hazard right and greenside bunker left"
                >
                    <rect width="560" height="230" fill="var(--viz-canvas)" />
                    <g stroke="var(--viz-grid)" strokeWidth="0.8">
                        <line x1="0" y1="58" x2="560" y2="58" />
                        <line x1="0" y1="115" x2="560" y2="115" />
                        <line x1="0" y1="172" x2="560" y2="172" />
                        <line x1="140" y1="0" x2="140" y2="230" />
                        <line x1="280" y1="0" x2="280" y2="230" />
                        <line x1="420" y1="0" x2="420" y2="230" />
                    </g>

                    {/* Right water hazard */}
                    <path
                        d="M368 18 L536 18 L536 212 L380 212 L356 125 L372 72 Z"
                        fill="var(--viz-water-fill)"
                        stroke="var(--viz-water)"
                        strokeWidth="1.2"
                    />
                    <text
                        x="424"
                        y="196"
                        fill="var(--viz-water)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        WATER HAZARD
                    </text>

                    {/* Left bunker */}
                    <ellipse
                        cx="182"
                        cy="144"
                        rx="28"
                        ry="44"
                        fill="var(--viz-bunker-fill)"
                        stroke="var(--viz-bunker)"
                        strokeWidth="1.2"
                    />
                    <text x="155" y="204" fill="var(--viz-bunker)" fontSize="9" fontFamily="var(--font-mono)">
                        BUNKER
                    </text>

                    {/* Putting green */}
                    <ellipse
                        cx="280"
                        cy="115"
                        rx="68"
                        ry="74"
                        fill="var(--viz-green-fill)"
                        stroke="var(--viz-green)"
                        strokeWidth="1.6"
                    />

                    {/* Shifted optimal aim ellipses */}
                    <g transform="translate(248, 112) rotate(-18)">
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="84"
                            ry="56"
                            fill="none"
                            stroke="var(--viz-ellipse-90)"
                            strokeWidth="1.2"
                            strokeDasharray="5 3"
                        />
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="58"
                            ry="38"
                            fill="none"
                            stroke="var(--viz-ellipse-68)"
                            strokeWidth="1.4"
                        />
                        <ellipse
                            cx="0"
                            cy="0"
                            rx="34"
                            ry="22"
                            fill="none"
                            stroke="var(--viz-ellipse-50)"
                            strokeWidth="1.6"
                        />
                    </g>

                    {/* Pin vs Optimal aim */}
                    <circle cx="280" cy="115" r="4" fill="var(--ink)" />
                    <line x1="280" y1="115" x2="280" y2="85" stroke="var(--ink)" strokeWidth="1.4" />
                    <polygon points="280,85 294,91 280,97" fill="var(--copper)" />

                    <circle cx="248" cy="112" r="4" fill="var(--copper)" />
                    <line
                        x1="248"
                        y1="112"
                        x2="280"
                        y2="115"
                        stroke="var(--copper)"
                        strokeWidth="1.2"
                        strokeDasharray="2 2"
                    />

                    {/* Legend plate */}
                    <rect
                        x="20"
                        y="20"
                        width="132"
                        height="72"
                        rx="3"
                        fill="var(--surface)"
                        stroke="var(--border)"
                    />
                    <text
                        x="30"
                        y="38"
                        fill="var(--product-dispersion)"
                        fontSize="9.5"
                        fontFamily="var(--font-mono)"
                    >
                        BIVARIATE MODEL
                    </text>
                    <text x="30" y="55" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)">
                        50% · 68% · 90% σ
                    </text>
                    <text x="30" y="71" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
                        Aim offset: −8 yd
                    </text>
                    <text x="30" y="84" fill="var(--ink-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                        ρ = −0.25
                    </text>
                </svg>
                <figcaption className="flex items-center justify-between border-t border-border px-3.5 py-2 font-mono text-[0.68rem] text-ink-muted">
                    <span>FIG 02 · DISPERSION COVARIANCE &amp; HAZARD INTEGRATION</span>
                    <span>INTERACTIVE IN LAB</span>
                </figcaption>
            </figure>
        );
    }

    return (
        <figure className="overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
            <svg
                viewBox="0 0 560 230"
                className={`w-full ${compact ? "h-44" : "h-56"} block`}
                role="img"
                aria-label="Sentinel single-binary Rust control plane schematic: Web, CLI, HomeKit, and MCP adapters routing through one canonical Command and Query Bus to local LAN devices and SQLite WAL"
            >
                <rect width="560" height="230" fill="var(--viz-canvas)" />
                <g stroke="var(--viz-grid)" strokeWidth="0.8">
                    <line x1="0" y1="58" x2="560" y2="58" />
                    <line x1="0" y1="115" x2="560" y2="115" />
                    <line x1="0" y1="172" x2="560" y2="172" />
                    <line x1="140" y1="0" x2="140" y2="230" />
                    <line x1="280" y1="0" x2="280" y2="230" />
                    <line x1="420" y1="0" x2="420" y2="230" />
                </g>

                {/* Surfaces */}
                <rect
                    x="24"
                    y="28"
                    width="126"
                    height="174"
                    rx="4"
                    fill="var(--surface)"
                    stroke="var(--border-strong)"
                />
                <text x="36" y="48" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
                    SURFACES
                </text>
                <rect
                    x="36"
                    y="58"
                    width="102"
                    height="26"
                    rx="2"
                    fill="var(--product-sentinel-soft)"
                    stroke="var(--border)"
                />
                <text x="45" y="75" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)">
                    Web &amp; Wall UI
                </text>
                <rect
                    x="36"
                    y="92"
                    width="102"
                    height="26"
                    rx="2"
                    fill="var(--product-sentinel-soft)"
                    stroke="var(--border)"
                />
                <text x="45" y="109" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)">
                    CLI &amp; Shortcuts
                </text>
                <rect
                    x="36"
                    y="126"
                    width="102"
                    height="26"
                    rx="2"
                    fill="var(--product-sentinel-soft)"
                    stroke="var(--border)"
                />
                <text x="45" y="143" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)">
                    Apple HomeKit
                </text>
                <rect
                    x="36"
                    y="160"
                    width="102"
                    height="26"
                    rx="2"
                    fill="var(--product-sentinel-soft)"
                    stroke="var(--border)"
                />
                <text x="45" y="177" fill="var(--ink)" fontSize="9.5" fontFamily="var(--font-mono)">
                    Scoped MCP
                </text>

                <line
                    x1="150"
                    y1="115"
                    x2="196"
                    y2="115"
                    stroke="var(--product-sentinel)"
                    strokeWidth="1.6"
                />

                {/* Canonical Command Bus */}
                <rect
                    x="196"
                    y="38"
                    width="166"
                    height="154"
                    rx="4"
                    fill="var(--surface)"
                    stroke="var(--product-sentinel)"
                    strokeWidth="1.6"
                />
                <text
                    x="210"
                    y="60"
                    fill="var(--product-sentinel)"
                    fontSize="9.5"
                    fontFamily="var(--font-mono)"
                >
                    SINGLE RUST BINARY
                </text>
                <text x="210" y="80" fill="var(--ink)" fontSize="13.5" fontFamily="var(--font-serif)">
                    Command &amp; Query Bus
                </text>
                <rect x="210" y="94" width="138" height="36" rx="2" fill="var(--bg)" stroke="var(--border)" />
                <text x="218" y="110" fill="var(--ink)" fontSize="9" fontFamily="var(--font-mono)">
                    Typed Authorization
                </text>
                <text x="218" y="123" fill="var(--ink-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                    Deterministic Rules
                </text>
                <rect
                    x="210"
                    y="140"
                    width="138"
                    height="36"
                    rx="2"
                    fill="var(--bg)"
                    stroke="var(--border)"
                />
                <text x="218" y="156" fill="var(--ink)" fontSize="9" fontFamily="var(--font-mono)">
                    SQLite WAL Registry
                </text>
                <text x="218" y="169" fill="var(--ink-muted)" fontSize="8.5" fontFamily="var(--font-mono)">
                    Encrypted Secrets
                </text>

                <line
                    x1="362"
                    y1="115"
                    x2="404"
                    y2="115"
                    stroke="var(--product-sentinel)"
                    strokeWidth="1.6"
                />

                {/* LAN Adapters */}
                <rect
                    x="404"
                    y="28"
                    width="132"
                    height="174"
                    rx="4"
                    fill="var(--surface)"
                    stroke="var(--border-strong)"
                />
                <text x="416" y="48" fill="var(--ink-muted)" fontSize="9" fontFamily="var(--font-mono)">
                    LOCAL LAN ONLY
                </text>
                <text x="416" y="76" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    • Lighting (CLIP v2)
                </text>
                <text x="416" y="100" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    • Climate (HAP-IP)
                </text>
                <text x="416" y="124" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    • Cameras (fMP4)
                </text>
                <text x="416" y="148" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    • Wi-Fi Presence
                </text>
                <text x="416" y="172" fill="var(--ink)" fontSize="10" fontFamily="var(--font-mono)">
                    • House Ops Logs
                </text>
            </svg>
            <figcaption className="flex items-center justify-between border-t border-border px-3.5 py-2 font-mono text-[0.68rem] text-ink-muted">
                <span>FIG 03 · SENTINEL CANONICAL CONTROL PLANE</span>
                <span>SANITIZED ARCHITECTURE</span>
            </figcaption>
        </figure>
    );
}
