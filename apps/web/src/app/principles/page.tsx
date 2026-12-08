import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";

export const metadata: Metadata = {
    title: "Operating Principles",
    description:
        "The operating philosophy of M.F. Miller Supply Co.: privacy and trust, local-first restraint, open specifications, native solutions, deliberate leverage, and endurance.",
};

const PRINCIPLES = [
    {
        number: "01",
        title: "Privacy and Trust",
        thesis: "People should own the things they create. Software should respect personal information and avoid unnecessary dependency on external services.",
        practice:
            "Homeberry stores family records locally in SQLite with exact Markdown recovery and zero mandatory accounts. Sentinel runs on your own LAN with encrypted credentials. This website ships no ad trackers, no analytics scripts, and stores preferences solely in your browser.",
    },
    {
        number: "02",
        title: "Distribute When Necessary",
        thesis: "Infrastructure should serve the product rather than define it. Use local computation, storage, and native capabilities whenever they satisfy the problem.",
        practice:
            "This site builds to static HTML and executes bivariate Gaussian integration client-side via Rust/WASM inside a Web Worker—no database, no origin server, and near-zero operating overhead.",
    },
    {
        number: "03",
        title: "Open Source What We Can",
        thesis: "Shared knowledge, interoperable protocols, open datasets, and reusable infrastructure benefit everyone. Commercial success does not require artificially restricting collectively useful information.",
        practice:
            "Sentinel ships all three repositories—sentinel, sentinel-studio, and sentinel-weather-station—under Apache-2.0. Faro and Prism ship under MIT. Dispersion publishes dispersion-math and course-atlas-spec under MIT, and Homeberry publishes homeberry-sync, homeberry-hub (MIT / Apache-2.0), and homeberry-relay (MIT) so anyone can audit the sync, hub, and blind-relay stack directly.",
    },
    {
        number: "04",
        title: "Exhaust Native Solutions",
        thesis: "Understand and leverage existing operating systems, hardware, platforms, and standards before introducing additional abstraction or infrastructure.",
        practice:
            "Homeberry uses Swift 6, TextKit, and offline Apple Vision OCR. Dispersion uses Apple Maps Metal rendering, barometric sensors, and Pro LiDAR. On the web, we rely on static HTML, CSS custom properties, and standard browser primitives before adding runtime weight.",
    },
    {
        number: "05",
        title: "Build With Leverage",
        thesis: "Modern intelligence, automation, and agentic development expand what an independent engineer can accomplish. Use that leverage deliberately, with human judgment and accountability directing the work.",
        practice:
            "Every repository enforces strict package boundaries, canonical schemas, deterministic content pipelines, Rust and TypeScript verification gates, and explicit human editorial approval before publication.",
    },
    {
        number: "06",
        title: "Build to Endure",
        thesis: "Favor useful, maintainable, economically sustainable software over artificial dependency, unnecessary subscriptions, and growth for its own sake. Complexity should be discoverable, not mandatory.",
        practice:
            "Dispersion starts with clean yardages and scoring on the first tee, revealing covariance ellipses and tactical aim sweeps only when you ask. Products are engineered to remain dependable years from now.",
    },
];

export default function PrinciplesPage() {
    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="06 / Principles"
                title="How we build and why."
                description="Principles only count when they constrain actual engineering decisions. These six rules show up directly in the architecture of our products and this website."
                metaLabel="Operating Rules"
                metaValue="01 through 06"
            />

            <ol className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                {PRINCIPLES.map((item) => (
                    <li key={item.number} className="heritage-cell grid gap-6 p-6 sm:p-8 lg:grid-cols-12">
                        <div className="lg:col-span-4 space-y-2">
                            <span className="inline-flex rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                                {item.number}
                            </span>
                            <h2 className="font-editorial text-2xl font-semibold text-ink">{item.title}</h2>
                        </div>
                        <div className="lg:col-span-8 space-y-3">
                            <p className="text-base leading-relaxed text-ink">{item.thesis}</p>
                            <p className="text-base leading-relaxed text-ink-secondary sm:text-sm">
                                <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                    In practice —{" "}
                                </span>
                                {item.practice}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>

            <div className="flex flex-wrap items-center gap-6 text-sm">
                <Link
                    href="/products"
                    className="font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                >
                    Browse products →
                </Link>
                <Link
                    href="/lab/shot-dispersion-explorer"
                    className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                >
                    Open Shot Dispersion Lab →
                </Link>
            </div>
        </div>
    );
}
