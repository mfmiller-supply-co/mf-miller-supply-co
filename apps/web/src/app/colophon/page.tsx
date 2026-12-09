import { STUDIO_WASM_BUILD_ID } from "@studio/wasm";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/primitives";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Colophon",
    description:
        "How mfmillersupplyco.com is engineered: static Next.js 16 export, Rust/WebAssembly Web Workers, canonical command bus, custom optical icons, zero trackers, and Agent-Ready Markdown negotiation.",
};

const ARCHITECTURE_SPECS: ReadonlyArray<{
    code: string;
    title: string;
    body: ReactNode;
    spec: string;
}> = [
    {
        code: "01 // STATIC EXPORT & EDGE",
        title: "Zero Origin Server, Zero Trackers",
        body: "Compiled to static HTML, CSS, and assets via Next.js 16 (output: export) and served from Cloudflare Pages. Readable without JavaScript, with zero analytics scripts, zero advertising pixels, and zero third-party cookies. Direct correspondence routes through a single minimal Cloudflare Pages Function (/api/contact) backed by Turnstile, D1, and Cloudflare Email Sending.",
        spec: "NEXT.JS 16 · CLOUDFLARE PAGES · ZERO COOKIES",
    },
    {
        code: "02 // RUST & WEBASSEMBLY LAB",
        title: "Real Computation Off the Main Thread",
        body: "The interactive workbenches under /lab compile from four Rust 2024 crates (studio-math, studio-geometry, studio-demos with #![forbid(unsafe_code)], and studio-wasm) using wasm-bindgen and wasm-opt, executing inside a dedicated Web Worker rather than re-implementing numerical models in JavaScript.",
        spec: `RUST 2024 · WASM BUILD ${STUDIO_WASM_BUILD_ID.toUpperCase()}`,
    },
    {
        code: "03 // CANONICAL COMMAND BUS",
        title: "One Registry Across Every Surface",
        body: (
            <>
                Every navigation jump, theme switch, catalog edition toggle, bookmark, and lab action is
                declared once in <code className="font-mono text-xs text-ink">@studio/commands</code>. Header
                controls, the{" "}
                <Kbd size="sm" className="mx-0.5 align-middle">
                    ⌘K
                </Kbd>{" "}
                command palette, keyboard shortcuts (
                <code className="font-mono text-xs text-ink">@tanstack/react-hotkeys</code>), the
                machine-readable <code className="font-mono text-xs text-ink">/data/capabilities.json</code>{" "}
                manifest, and our WebMCP (
                <code className="font-mono text-xs text-ink">navigator.modelContext</code>) browser-agent
                adapter all derive from that single React-free contract.
            </>
        ),
        spec: "CANONICAL COMMAND BUS · WEBMCP · /DATA/CAPABILITIES.JSON",
    },
    {
        code: "04 // AGENT-READY WEB",
        title: "Zero-Cost Markdown Content Negotiation",
        body: "A lightweight Cloudflare Pages Function inspects Accept: text/markdown requests and serves build-time deterministic Markdown twins (/md/*) with Vary: Accept and Content-Signal headers (search=yes, ai-input=yes, ai-train=no), paired with /llms.txt, /llms-full.txt, RFC 9727 /.well-known/api-catalog, and /.well-known/agent-skills.",
        spec: "ACCEPT: TEXT/MARKDOWN · RFC 9727 · LLMS-FULL.TXT",
    },
];

export default function ColophonPage() {
    const { company, products, openWorks, articles, releases, experiments } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="10 / Colophon"
                title="How this site is built."
                description="This website follows the same operating constraints as our products: static-first restraint, typed contracts, compiled Rust where computation matters, zero user tracking, and inspectable public source."
                metaLabel="Build Hash"
                metaValue={`WASM ${STUDIO_WASM_BUILD_ID} · 0 Trackers`}
            />

            <section aria-labelledby="architecture-specs-heading" className="space-y-6">
                <h2 id="architecture-specs-heading" className="section-kicker">
                    System Architecture
                </h2>

                <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                    {ARCHITECTURE_SPECS.map((item) => (
                        <article
                            key={item.code}
                            className="heritage-cell flex flex-col justify-between gap-6 p-6 sm:p-7"
                        >
                            <div className="space-y-3">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    {item.code}
                                </span>
                                <h3 className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink">
                                    {item.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-ink-secondary">{item.body}</p>
                            </div>
                            <div className="border-t border-border/80 pt-3.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] text-ink-muted">
                                {item.spec}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="grid gap-8 lg:grid-cols-12">
                <div className="glass-panel rounded-2xl p-6 space-y-4 lg:col-span-7">
                    <h2 className="section-kicker">Typography, Visual Craft &amp; Editions</h2>
                    <dl className="divide-y divide-border text-sm">
                        <div className="grid gap-1 py-3 first:pt-0 sm:grid-cols-12">
                            <dt className="font-mono text-xs uppercase text-ink-muted sm:col-span-4">
                                Typefaces
                            </dt>
                            <dd className="text-ink-secondary sm:col-span-8">
                                Self-hosted variable <span className="text-ink">Geist</span>,{" "}
                                <span className="text-ink">Geist Mono</span>, and{" "}
                                <span className="text-ink">Newsreader</span> via Fontsource—zero external font
                                requests.
                            </dd>
                        </div>
                        <div className="grid gap-1 py-3 sm:grid-cols-12">
                            <dt className="font-mono text-xs uppercase text-ink-muted sm:col-span-4">
                                Iconography
                            </dt>
                            <dd className="text-ink-secondary sm:col-span-8">
                                Custom 20×20 optical SVG icon kit (
                                <code className="font-mono text-xs text-ink">1.5px</code> stroke weight) and
                                discrete sculpted{" "}
                                <Kbd size="sm" className="mx-0.5 align-middle">
                                    ⌘K
                                </Kbd>{" "}
                                keyboard keycaps for every shortcut reference, plus bespoke SVG hardware
                                artifacts and woodcut plates.
                            </dd>
                        </div>
                        <div className="grid gap-1 py-3 sm:grid-cols-12">
                            <dt className="font-mono text-xs uppercase text-ink-muted sm:col-span-4">
                                Appearances
                            </dt>
                            <dd className="text-ink-secondary sm:col-span-8">
                                Dark Oiled Charcoal and Light Archival Paper in primary Studio view, plus the
                                1897 Mail-Order Catalog edition (Sunlit Newsprint &amp; Gaslight Walnut
                                Ledger, toggleable via header or{" "}
                                <Kbd size="sm" className="mx-0.5 align-middle">
                                    ⌥G
                                </Kbd>
                                ).
                            </dd>
                        </div>
                        <div className="grid gap-1 py-3 sm:grid-cols-12">
                            <dt className="font-mono text-xs uppercase text-ink-muted sm:col-span-4">
                                Published Corpus
                            </dt>
                            <dd className="font-mono text-xs text-ink sm:col-span-8">
                                {products.length} products · {openWorks.length} open works ·{" "}
                                {experiments.length} Rust/WASM labs · {articles.length} field notes ·{" "}
                                {releases.length} releases
                            </dd>
                        </div>
                        <div className="grid gap-1 py-3 last:pb-0 sm:grid-cols-12">
                            <dt className="font-mono text-xs uppercase text-ink-muted sm:col-span-4">
                                Verification Gate
                            </dt>
                            <dd className="text-ink-secondary sm:col-span-8">
                                Oxfmt, Oxlint, strict TypeScript, Rust{" "}
                                <code className="font-mono text-xs text-ink">fmt</code> +{" "}
                                <code className="font-mono text-xs text-ink">clippy -D warnings</code> + unit
                                tests, Zod content/draft-isolation checks, Vitest, export verification, and
                                Playwright desktop &amp; mobile E2E tests.
                            </dd>
                        </div>
                    </dl>
                </div>

                <aside className="glass-panel rounded-2xl p-6 space-y-5 lg:col-span-5">
                    <h2 className="section-kicker">Verified Public Source &amp; Endpoints</h2>
                    <ul className="divide-y divide-border text-sm">
                        {[
                            {
                                label: "Studio GitHub Organization",
                                href: "https://github.com/mfmiller-supply-co",
                                display: "github.com/mfmiller-supply-co",
                                external: true,
                            },
                            {
                                label: "Website Source Repository",
                                href: "https://github.com/mfmiller-supply-co/mf-miller-supply-co",
                                display: "mfmiller-supply-co/mf-miller-supply-co",
                                external: true,
                            },
                            {
                                label: "Homeberry Organization",
                                href: "https://github.com/homeberry-app",
                                display: "github.com/homeberry-app",
                                external: true,
                            },
                            {
                                label: "Dispersion Organization",
                                href: "https://github.com/dispersion-app",
                                display: "github.com/dispersion-app",
                                external: true,
                            },
                            {
                                label: "Capabilities Manifest",
                                href: "/data/capabilities.json",
                                display: "/data/capabilities.json",
                                external: false,
                            },
                            {
                                label: "Full LLM Compendium",
                                href: "/llms-full.txt",
                                display: "/llms-full.txt",
                                external: false,
                            },
                            {
                                label: "Humans Colophon",
                                href: "/humans.txt",
                                display: "/humans.txt",
                                external: false,
                            },
                        ].map((item) => (
                            <li key={item.href} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
                                <span className="text-xs text-ink-muted">{item.label}</span>
                                <a
                                    href={item.href}
                                    target={item.external ? "_blank" : undefined}
                                    rel={item.external ? "noopener noreferrer" : undefined}
                                    className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                                >
                                    {item.display}
                                    {item.external ? <ArrowUpRightIcon className="h-3.5 w-3.5" /> : null}
                                </a>
                            </li>
                        ))}
                    </ul>

                    <div className="border-t border-border pt-4 flex items-center justify-between text-xs">
                        <span className="font-mono text-ink-muted">
                            {company.name} · Est. {company.establishedYear}
                        </span>
                        <Link
                            href="/now"
                            className="inline-flex items-center gap-1 font-mono text-accent hover:underline"
                        >
                            On the bench
                            <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </aside>
            </section>
        </div>
    );
}
