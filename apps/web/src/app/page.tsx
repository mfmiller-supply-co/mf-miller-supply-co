import { ArrowRight, Code2, FlaskConical, Layers } from "lucide-react";
import Link from "next/link";
import { HomePageViewSwitch } from "@/components/studio/HomePageViewSwitch";
import { ProductShelf } from "@/components/studio/ProductShelf";
import { SupplyCraftGrid } from "@/components/studio/SupplyCraftGrid";
import { OpenWorkChipCard } from "@/components/studio/SupplyModules";
import { Button } from "@/components/ui/primitives";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { formatDateLong, getStudioContent } from "@/lib/studio-data";

const CORE_PRINCIPLES = [
    {
        n: "01",
        title: "Privacy and Trust",
        body: "People own the files they make. Software should keep personal data local and stay out of third-party clouds whenever possible.",
    },
    {
        n: "02",
        title: "Distribute When Necessary",
        body: "Use local storage, local computation, and the device in your hand before standing up servers or accounts.",
    },
    {
        n: "03",
        title: "Open Source What We Can",
        body: "Math libraries, course formats, and sync engines belong in the open. Honest software does not need artificial lock-in.",
    },
    {
        n: "04",
        title: "Exhaust Native Solutions",
        body: "Learn what Apple platforms, Rust, SQLite, and standard web browsers already do well before adding another layer.",
    },
    {
        n: "05",
        title: "Build With Leverage",
        body: "Modern tooling and agentic workflows let a small, accountable studio build at broad scope while human judgment owns the product.",
    },
    {
        n: "06",
        title: "Build to Endure",
        body: "Complexity should be discoverable, not mandatory. Build tools meant to stay useful for years without artificial rent.",
    },
];

export default function HomePage() {
    const { company, products, openWorks, articles, experiments } = getStudioContent();
    const featuredExperiment = experiments[0];

    return (
        <HomePageViewSwitch
            company={company}
            products={products.map((p) => ({ frontmatter: p.frontmatter }))}
            openWorks={openWorks.map((w) => ({ frontmatter: w.frontmatter }))}
            articles={articles.map((a) => ({
                frontmatter: a.frontmatter,
                readingTimeMinutes: a.readingTimeMinutes,
            }))}
            experiments={experiments.map((e) => ({ frontmatter: e.frontmatter }))}
        >
            <div className="relative overflow-x-clip">
                {/* Precision architectural grid + subtle studio-emerald atmosphere */}
                <div
                    aria-hidden="true"
                    className="hero-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[36rem]"
                />

                <div className="relative mx-auto max-w-[var(--studio-max-width)] px-4 sm:px-6">
                    {/* Refined Architectural Hero */}
                    <section className="pt-12 pb-14 sm:pt-20 sm:pb-20">
                        <div className="max-w-4xl">
                            <div
                                style={{ ["--stagger-delay" as string]: "0ms" }}
                                className="glass-panel studio-stagger inline-flex max-w-full items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-secondary"
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                />
                                <span className="sm:hidden">Lehigh Valley, PA · Est. 2026</span>
                                <span className="hidden sm:inline">
                                    Independent Software Studio · Lehigh Valley, PA · Est. 2026
                                </span>
                            </div>

                            <h1
                                style={{ ["--stagger-delay" as string]: "45ms" }}
                                className="hero-display-gradient studio-stagger mt-7 max-w-[14ch] font-editorial text-[clamp(2.75rem,8vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
                            >
                                {company.tagline}
                            </h1>

                            <p
                                style={{ ["--stagger-delay" as string]: "90ms" }}
                                className="studio-stagger mt-6 max-w-2xl text-[1.06rem] leading-relaxed text-ink-secondary sm:text-[1.16rem]"
                            >
                                {company.positioning} Founded and operated by{" "}
                                <Link
                                    href="/about"
                                    className="font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                                >
                                    {company.founder.name}
                                </Link>{" "}
                                in Pennsylvania&rsquo;s Lehigh Valley.
                            </p>

                            <div
                                style={{ ["--stagger-delay" as string]: "135ms" }}
                                className="studio-stagger mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                            >
                                <Button
                                    asChild
                                    variant="primary"
                                    size="lg"
                                    className="group w-full sm:w-auto"
                                >
                                    <Link href="/products">
                                        Explore Products
                                        <ArrowRight
                                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </Button>
                                <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                                    <Link href="/lab">
                                        <FlaskConical className="h-4 w-4 text-accent" aria-hidden="true" />
                                        Interactive Rust / WASM Lab
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        {/* Factual engineering specification strip */}
                        <dl
                            style={{ ["--stagger-delay" as string]: "180ms" }}
                            className="glass-panel studio-stagger mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border sm:mt-16 lg:grid-cols-4"
                        >
                            <div className="bg-surface/90 px-4 py-3.5">
                                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Core Stack
                                </dt>
                                <dd className="mt-1 font-mono text-xs text-ink">
                                    Swift 6 · Rust · WASM · TS
                                </dd>
                            </div>
                            <div className="bg-surface/90 px-4 py-3.5">
                                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Architecture
                                </dt>
                                <dd className="mt-1 font-mono text-xs text-ink">
                                    Local-First · SQLite · CRDT
                                </dd>
                            </div>
                            <div className="bg-surface/90 px-4 py-3.5">
                                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Open Works
                                </dt>
                                <dd className="mt-1 font-mono text-xs text-accent">
                                    {openWorks.length} MIT / Apache-2.0 Repos
                                </dd>
                            </div>
                            <div className="bg-surface/90 px-4 py-3.5">
                                <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                    Telemetry
                                </dt>
                                <dd className="mt-1 font-mono text-xs text-ink">
                                    Zero Trackers · Zero Cookies
                                </dd>
                            </div>
                        </dl>

                        {/* Precision 3-column glass navigation rail */}
                        <div
                            style={{ ["--stagger-delay" as string]: "220ms" }}
                            className="studio-stagger mt-3 grid gap-3 sm:grid-cols-3"
                        >
                            <Link
                                href="/products"
                                className="glass-panel studio-card-interactive group flex flex-col justify-between gap-3 rounded-xl p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                                        <Layers className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="font-mono text-[0.68rem] text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent">
                                        01 →
                                    </span>
                                </div>
                                <div>
                                    <div className="font-medium text-ink">Products</div>
                                    <p className="mt-1 text-sm text-ink-muted">
                                        Homeberry, Dispersion, and Sentinel
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/lab"
                                className="glass-panel studio-card-interactive group flex flex-col justify-between gap-3 rounded-xl p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                                        <FlaskConical className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="font-mono text-[0.68rem] text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent">
                                        02 →
                                    </span>
                                </div>
                                <div>
                                    <div className="font-medium text-ink">Interactive Lab</div>
                                    <p className="mt-1 text-sm text-ink-muted">
                                        Shot dispersion &amp; local-first sync in Rust/WASM
                                    </p>
                                </div>
                            </Link>

                            <Link
                                href="/open-works"
                                className="glass-panel studio-card-interactive group flex flex-col justify-between gap-3 rounded-xl p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-border bg-accent-soft text-accent transition-transform duration-200 group-hover:scale-105">
                                        <Code2 className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <span className="font-mono text-[0.68rem] text-ink-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent">
                                        03 →
                                    </span>
                                </div>
                                <div>
                                    <div className="font-medium text-ink">Open Works</div>
                                    <p className="mt-1 text-sm text-ink-muted">
                                        Open CRDT sync, hubs, math &amp; schemas
                                    </p>
                                </div>
                            </Link>
                        </div>
                    </section>

                    {/* 01 / Outfitter Supply Shelf — Packaged Software Editions */}
                    <section
                        aria-labelledby="products-heading"
                        className="border-t border-border py-14 sm:py-20"
                    >
                        <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 id="products-heading" className="section-kicker">
                                    01 / Supply Shelf · Packaged Software
                                </h2>
                                <p className="mt-2 font-editorial text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                                    Software built like something worth keeping on a shelf.
                                </p>
                            </div>
                            <Link
                                href="/products"
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                            >
                                Full catalog
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <ProductShelf products={products} />
                    </section>

                    {/* 02 / Standard Issue — Construction & Packing Specs */}
                    <section
                        aria-labelledby="architecture-heading"
                        className="border-t border-border py-14 sm:py-20"
                    >
                        <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 id="architecture-heading" className="section-kicker">
                                    02 / Standard Issue · Packing &amp; Construction
                                </h2>
                                <p className="mt-2 max-w-2xl font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                    Local-first tools packed without cloud rent or dark patterns.
                                </p>
                            </div>
                            <Link
                                href="/principles"
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                            >
                                Operating principles
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <SupplyCraftGrid openWorksCount={openWorks.length} />
                    </section>

                    {/* 03 / Open Works — Hairline Spec Index */}
                    <section
                        aria-labelledby="open-works-heading"
                        className="border-t border-border py-14 sm:py-20"
                    >
                        <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 id="open-works-heading" className="section-kicker">
                                    03 / Open Works
                                </h2>
                                <p className="mt-2 max-w-2xl font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                    Libraries, schemas, and sync infrastructure published under permissive
                                    open licenses.
                                </p>
                            </div>
                            <Link
                                href="/open-works"
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                            >
                                All specifications
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                            {openWorks.map((doc, idx) => (
                                <OpenWorkChipCard
                                    key={doc.frontmatter.slug}
                                    work={doc.frontmatter}
                                    index={idx}
                                />
                            ))}
                        </div>
                    </section>

                    {/* Interactive Lab — Live Rust/WASM Instrument */}
                    {featuredExperiment ? (
                        <section
                            aria-labelledby="lab-heading"
                            className="border-t border-border py-14 sm:py-20"
                        >
                            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-2xl">
                                    <p className="section-kicker">04 / Interactive Lab</p>
                                    <h2
                                        id="lab-heading"
                                        className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl"
                                    >
                                        {featuredExperiment.frontmatter.title}
                                    </h2>
                                    <p className="mt-2 text-base leading-relaxed text-ink-secondary sm:text-sm">
                                        {featuredExperiment.frontmatter.summary}
                                    </p>
                                </div>
                                <Link
                                    href={`/lab/${featuredExperiment.frontmatter.slug}`}
                                    className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                                >
                                    Full workbench
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                            </div>

                            <ShotDispersionExplorer compact />
                        </section>
                    ) : null}

                    {/* Field Notes — Glass Journal Index */}
                    <section
                        aria-labelledby="field-notes-heading"
                        className="border-t border-border py-14 sm:py-20"
                    >
                        <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 id="field-notes-heading" className="section-kicker">
                                    05 / Field Notes
                                </h2>
                                <p className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                    Writing on software, systems, and building independently.
                                </p>
                            </div>
                            <Link
                                href="/field-notes"
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                            >
                                Archive &amp; RSS
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <div className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                            {articles.map((article, idx) => (
                                <article
                                    key={article.frontmatter.slug}
                                    className="heritage-cell grid gap-2 p-5 transition-colors hover:bg-surface-subtle/45 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-6 sm:py-6"
                                >
                                    <div className="space-y-0.5 font-mono text-xs sm:col-span-3">
                                        <div className="text-[0.66rem] uppercase tracking-[0.14em] text-copper">
                                            No. 0{idx + 1}
                                        </div>
                                        <time
                                            dateTime={article.frontmatter.publishedAt}
                                            className="block text-ink-muted"
                                        >
                                            {formatDateLong(article.frontmatter.publishedAt)}
                                        </time>
                                    </div>

                                    <div className="sm:col-span-7">
                                        <h3 className="font-editorial text-xl font-semibold text-ink sm:text-[1.35rem]">
                                            <Link
                                                href={`/field-notes/${article.frontmatter.slug}`}
                                                className="transition-colors hover:text-accent"
                                            >
                                                {article.frontmatter.title}
                                            </Link>
                                        </h3>
                                        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                                            {article.frontmatter.summary}
                                        </p>
                                    </div>

                                    <div className="font-mono text-xs uppercase text-ink-muted sm:col-span-2 sm:text-right">
                                        {article.readingTimeMinutes} min
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>

                    {/* Operating Principles — Anodized Code Plate Grid */}
                    <section
                        aria-labelledby="principles-heading"
                        className="border-t border-border py-14 sm:py-20"
                    >
                        <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-end sm:justify-between">
                            <div>
                                <h2 id="principles-heading" className="section-kicker">
                                    06 / Operating Principles
                                </h2>
                                <p className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                    How the software is designed, owned, and maintained.
                                </p>
                            </div>
                            <Link
                                href="/principles"
                                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                            >
                                Read in full
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </div>

                        <ol className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] sm:grid-cols-2 lg:grid-cols-3">
                            {CORE_PRINCIPLES.map((item) => (
                                <li
                                    key={item.n}
                                    className="heritage-cell space-y-2.5 p-6 transition-colors hover:bg-surface-subtle/40"
                                >
                                    <span className="inline-flex rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.68rem] font-medium tracking-[0.12em] text-copper">
                                        {item.n}
                                    </span>
                                    <h3 className="font-editorial text-lg font-semibold text-ink">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-ink-secondary">{item.body}</p>
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>
            </div>
        </HomePageViewSwitch>
    );
}
