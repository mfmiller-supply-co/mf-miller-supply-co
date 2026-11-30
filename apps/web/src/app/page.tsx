import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { ProductExhibit, ProductMark } from "@/components/studio/ProductExhibits";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { formatDateLong, formatLifecycleLabel, getStudioContent } from "@/lib/studio-data";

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
        body: "Math libraries, course formats, and transport relays belong in the open. Honest software does not need artificial lock-in.",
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
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 sm:px-6">
            {/* Broadsheet Masthead Hero */}
            <section className="pt-8 pb-12 sm:pt-20 sm:pb-20">
                <p className="font-mono text-xs uppercase tracking-[0.12em] text-ink-muted sm:tracking-[0.14em]">
                    {company.location.display} · Independent Software Studio
                </p>

                <h1 className="mt-4 max-w-[16ch] font-editorial text-[clamp(2.65rem,11vw,5.4rem)] font-normal leading-[1.02] tracking-[-0.03em] text-ink sm:mt-5 sm:leading-[0.98]">
                    {company.tagline}
                </h1>

                <div className="mt-8 grid gap-7 border-t border-border pt-6 sm:mt-10 sm:gap-8 sm:pt-7 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-7">
                        <p className="max-w-xl text-[1.0625rem] leading-relaxed text-ink-secondary sm:text-[1.08rem]">
                            {company.positioning} Founded and operated by{" "}
                            <Link
                                href="/about"
                                className="text-ink underline decoration-border-strong underline-offset-4 hover:decoration-ink"
                            >
                                {company.founder.name}
                            </Link>{" "}
                            in Pennsylvania&rsquo;s Lehigh Valley.
                        </p>
                        <p className="font-mono text-[0.82rem] text-ink-muted sm:text-xs">
                            {company.secondaryPositioning}
                        </p>
                    </div>

                    <div className="lg:col-span-5 lg:pl-6">
                        <ul className="divide-y divide-border border-y border-border text-base sm:text-sm">
                            <li>
                                <Link
                                    href="/products"
                                    className="group flex min-h-[54px] items-center justify-between gap-3 py-3 text-ink hover:text-accent sm:min-h-[44px] sm:py-2.5"
                                >
                                    <span>Products — Homeberry, Dispersion, Sentinel</span>
                                    <ArrowRight
                                        className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent sm:h-3.5 sm:w-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/lab"
                                    className="group flex min-h-[54px] items-center justify-between gap-3 py-3 text-ink hover:text-accent sm:min-h-[44px] sm:py-2.5"
                                >
                                    <span>Interactive Lab — Rust / WASM Workbenches</span>
                                    <ArrowRight
                                        className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent sm:h-3.5 sm:w-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                            <li>
                                <Link
                                    href="/principles"
                                    className="group flex min-h-[54px] items-center justify-between gap-3 py-3 text-ink hover:text-accent sm:min-h-[44px] sm:py-2.5"
                                >
                                    <span>Operating Principles</span>
                                    <ArrowRight
                                        className="h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent sm:h-3.5 sm:w-3.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {/* Products — Three Full-Width Editorial Spreads, Zero Identical Cards */}
            <section aria-labelledby="products-heading" className="border-t border-border">
                <div className="flex flex-col gap-2 py-8 sm:flex-row sm:items-baseline sm:justify-between">
                    <h2 id="products-heading" className="section-kicker">
                        01 / Products &amp; Systems
                    </h2>
                    <Link
                        href="/products"
                        className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Full catalog →
                    </Link>
                </div>

                <div className="divide-y divide-border">
                    {products.map((doc, idx) => {
                        const p = doc.frontmatter;
                        const reversed = idx === 1;
                        return (
                            <article
                                key={p.slug}
                                className="grid gap-8 py-12 sm:py-16 lg:grid-cols-12 lg:items-center lg:gap-12"
                            >
                                <div className={`space-y-5 lg:col-span-5 ${reversed ? "lg:order-2" : ""}`}>
                                    <div className="flex items-center gap-3">
                                        <ProductMark accentTheme={p.accentTheme} size={30} />
                                        <span className="font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">
                                            {formatLifecycleLabel(p.lifecycleStatus)}
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className="font-editorial text-3xl font-normal tracking-[-0.02em] text-ink sm:text-[2.35rem] leading-tight">
                                            <Link href={`/products/${p.slug}`} className="hover:text-accent">
                                                {p.name}
                                            </Link>
                                        </h3>
                                        <p className="mt-1.5 font-editorial text-lg italic text-ink-secondary">
                                            {p.tagline}
                                        </p>
                                    </div>

                                    <p className="text-base leading-relaxed text-ink-secondary sm:text-[0.95rem]">
                                        {p.description}
                                    </p>

                                    <p className="font-mono text-[0.82rem] text-ink-muted sm:text-xs">
                                        {p.platforms.join(" · ")}
                                    </p>

                                    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-base sm:text-sm">
                                        <Link
                                            href={`/products/${p.slug}`}
                                            className="inline-flex min-h-[44px] items-center gap-1.5 font-medium text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent sm:min-h-0"
                                        >
                                            Read dossier
                                            <ArrowRight
                                                className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                                aria-hidden="true"
                                            />
                                        </Link>

                                        {p.website ? (
                                            <a
                                                href={p.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex min-h-[44px] items-center gap-1 font-mono text-sm text-ink-muted hover:text-ink sm:min-h-0 sm:text-xs"
                                            >
                                                {p.website.replace(/^https?:\/\//, "")}
                                                <ArrowUpRight
                                                    className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        ) : null}

                                        {p.relatedExperiments[0] ? (
                                            <Link
                                                href={`/lab/${p.relatedExperiments[0]}`}
                                                className="inline-flex min-h-[44px] items-center gap-1 font-mono text-sm text-accent hover:underline sm:min-h-0 sm:text-xs"
                                            >
                                                Open Lab →
                                            </Link>
                                        ) : null}
                                    </div>
                                </div>

                                <div className={`lg:col-span-7 ${reversed ? "lg:order-1" : ""}`}>
                                    <ProductExhibit accentTheme={p.accentTheme} />
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Open Works — Broadsheet Tabular Index (No Repetitive Cards) */}
            <section aria-labelledby="open-works-heading" className="border-t border-border py-14 sm:py-16">
                <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                        <h2 id="open-works-heading" className="section-kicker">
                            02 / Open Works
                        </h2>
                        <p className="mt-2 max-w-2xl font-editorial text-2xl font-normal text-ink sm:text-3xl">
                            Libraries, schemas, and sync infrastructure published under permissive open
                            licenses.
                        </p>
                    </div>
                    <Link
                        href="/open-works"
                        className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        All specifications →
                    </Link>
                </div>

                <div className="divide-y divide-border border-y border-border">
                    {openWorks.map((doc) => {
                        const w = doc.frontmatter;
                        return (
                            <div
                                key={w.slug}
                                className="grid gap-3 py-5 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                            >
                                <div className="sm:col-span-3">
                                    <Link
                                        href={`/open-works/${w.slug}`}
                                        className="font-mono text-sm font-medium text-ink hover:text-accent hover:underline"
                                    >
                                        {w.name}
                                    </Link>
                                    <div className="mt-0.5 font-mono text-[0.7rem] uppercase text-ink-muted">
                                        {w.kind} · {w.license}
                                    </div>
                                </div>

                                <p className="text-sm leading-relaxed text-ink-secondary sm:col-span-6">
                                    {w.summary}
                                </p>

                                <div className="flex items-center justify-between gap-4 sm:col-span-3 sm:justify-end">
                                    <span className="font-mono text-xs text-ink-muted">
                                        {w.languages.join(", ")}
                                    </span>
                                    <a
                                        href={w.repositoryUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-0.5 font-mono text-xs text-accent hover:underline"
                                    >
                                        GitHub
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Interactive Lab — Live Rust/WASM Instrument */}
            {featuredExperiment ? (
                <section aria-labelledby="lab-heading" className="border-t border-border py-14 sm:py-16">
                    <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="section-kicker">03 / Interactive Lab</p>
                            <h2
                                id="lab-heading"
                                className="mt-2 font-editorial text-2xl font-normal text-ink sm:text-3xl"
                            >
                                {featuredExperiment.frontmatter.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                                {featuredExperiment.frontmatter.summary}
                            </p>
                        </div>
                        <Link
                            href={`/lab/${featuredExperiment.frontmatter.slug}`}
                            className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                        >
                            Full workbench →
                        </Link>
                    </div>

                    <ShotDispersionExplorer compact />
                </section>
            ) : null}

            {/* Field Notes — Print Journal Index */}
            <section aria-labelledby="field-notes-heading" className="border-t border-border py-14 sm:py-16">
                <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                        <h2 id="field-notes-heading" className="section-kicker">
                            04 / Field Notes
                        </h2>
                        <p className="mt-2 font-editorial text-2xl font-normal text-ink sm:text-3xl">
                            Writing on software, systems, and building independently.
                        </p>
                    </div>
                    <Link
                        href="/field-notes"
                        className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Archive &amp; RSS →
                    </Link>
                </div>

                <div className="divide-y divide-border border-y border-border">
                    {articles.map((article) => (
                        <article
                            key={article.frontmatter.slug}
                            className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                        >
                            <time
                                dateTime={article.frontmatter.publishedAt}
                                className="font-mono text-xs text-ink-muted sm:col-span-3"
                            >
                                {formatDateLong(article.frontmatter.publishedAt)}
                            </time>

                            <div className="sm:col-span-7">
                                <h3 className="font-editorial text-xl font-normal text-ink sm:text-2xl">
                                    <Link
                                        href={`/field-notes/${article.frontmatter.slug}`}
                                        className="hover:text-accent"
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

            {/* Principles — Unboxed Numbered Broadsheet Columns */}
            <section aria-labelledby="principles-heading" className="border-t border-border py-14 sm:py-16">
                <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                        <h2 id="principles-heading" className="section-kicker">
                            05 / Operating Principles
                        </h2>
                        <p className="mt-2 font-editorial text-2xl font-normal text-ink sm:text-3xl">
                            How the software is designed, owned, and maintained.
                        </p>
                    </div>
                    <Link
                        href="/principles"
                        className="font-mono text-xs text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Read in full →
                    </Link>
                </div>

                <ol className="grid gap-x-12 gap-y-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-3">
                    {CORE_PRINCIPLES.map((item) => (
                        <li key={item.n} className="space-y-2">
                            <span className="font-mono text-xs text-copper">{item.n}</span>
                            <h3 className="font-editorial text-xl font-normal text-ink">{item.title}</h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">{item.body}</p>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
}
