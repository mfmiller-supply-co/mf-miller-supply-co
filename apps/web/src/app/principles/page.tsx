import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/primitives";

export const metadata: Metadata = {
    title: "Operating Principles",
    description:
        "The six operating principles guiding M.F. Miller Supply Co.: privacy and trust, minimal infrastructure, open source, native craft, deliberate leverage, and endurance.",
};

const PRINCIPLES = [
    {
        number: "01",
        title: "Privacy and Trust",
        thesis: "People should own the things they create. Software should respect personal information and avoid unnecessary dependency on external services.",
        practice:
            "Homeberry stores family records locally in SQLite with exact Markdown recovery and zero mandatory accounts. Sentinel runs on your own LAN with encrypted credentials. This website ships zero ad trackers, zero third-party analytics scripts, and stores preferences solely in your browser.",
    },
    {
        number: "02",
        title: "Distribute When Necessary",
        thesis: "Infrastructure should serve the product rather than define it. Use local computation, storage, and native capabilities whenever they satisfy the problem.",
        practice:
            "This studio site compiles to static HTML and serves interactive bivariate Gaussian integration via client-side Rust/WASM inside a Web Worker—no database, no origin server, and near-zero operational overhead.",
    },
    {
        number: "03",
        title: "Open Source What We Can",
        thesis: "Shared knowledge, interoperable protocols, open datasets, and reusable infrastructure benefit everyone. Commercial success does not require artificially restricting collectively useful information.",
        practice:
            "Dispersion publishes dispersion-math and course-atlas-spec under MIT. Homeberry publishes its zero-knowledge homeberry-relay under MIT so anyone can audit the transport boundary independently.",
    },
    {
        number: "04",
        title: "Exhaust Native Solutions",
        thesis: "Understand and leverage the capabilities of existing operating systems, hardware, platforms, and standards before introducing additional abstraction or infrastructure.",
        practice:
            "Homeberry builds with Swift 6, TextKit, and offline Apple Vision OCR. Dispersion builds on Apple Maps Metal rendering, barometric sensors, and Pro LiDAR. On the web, we favor semantic HTML, CSS custom properties, native standards, and URL state before adding framework weight.",
    },
    {
        number: "05",
        title: "Build With Leverage",
        thesis: "Modern intelligence, automation, and agentic development dramatically expand what independent engineers can accomplish. Use that leverage deliberately, with human judgment, accountability, and product understanding directing the work.",
        practice:
            "Our repositories are structured for fast, verifiable execution: explicit package boundaries, canonical schemas, deterministic content pipelines, Rust/TS verification loops, and human editorial approval before anything is published.",
    },
    {
        number: "06",
        title: "Build to Endure",
        thesis: "Favor useful, maintainable, economically sustainable software over artificial dependency, unnecessary subscriptions, and growth for its own sake. Complexity should be discoverable, not mandatory.",
        practice:
            "Dispersion greets you with clean yardages and scoring on hole one, revealing covariance ellipses and tactical aim sweeps only when you ask. Every product is designed to remain useful years from now without requiring hype to survive.",
    },
];

export default function PrinciplesPage() {
    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-12">
            <header className="max-w-3xl border-b border-border pb-8 space-y-4">
                <p className="section-kicker">Operating Philosophy</p>
                <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                    Six principles that shape both the software and the business.
                </h1>
                <p className="text-base leading-relaxed text-ink-secondary">
                    Principles only matter when they constrain real engineering choices. Each rule below
                    governs how we design products, write code, choose infrastructure, and decide what belongs
                    in the open.
                </p>
            </header>

            <ol className="divide-y divide-border border-b border-border">
                {PRINCIPLES.map((item) => (
                    <li key={item.number} className="grid gap-6 py-9 lg:grid-cols-12">
                        <div className="lg:col-span-4 space-y-1">
                            <span className="font-mono text-xs text-copper">{item.number}</span>
                            <h2 className="font-editorial text-2xl font-medium text-ink">{item.title}</h2>
                        </div>
                        <div className="lg:col-span-8 space-y-3">
                            <p className="text-base font-medium leading-relaxed text-ink">{item.thesis}</p>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                    In practice:{" "}
                                </span>
                                {item.practice}
                            </p>
                        </div>
                    </li>
                ))}
            </ol>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-border bg-surface p-6">
                <div className="max-w-xl">
                    <h2 className="font-editorial text-xl font-medium text-ink">
                        See these principles in working software.
                    </h2>
                    <p className="mt-1 text-sm text-ink-secondary">
                        Inspect the active product portfolio or open the Rust/WASM Shot Dispersion Lab.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                    <Button asChild variant="primary" size="md">
                        <Link href="/products">Explore Products</Link>
                    </Button>
                    <Button asChild variant="secondary" size="md">
                        <Link href="/lab/shot-dispersion-explorer">Open Interactive Lab</Link>
                    </Button>
                </div>
            </div>
        </div>
    );
}
