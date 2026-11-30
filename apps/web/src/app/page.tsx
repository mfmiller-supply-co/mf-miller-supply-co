import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";
import { ProductArchitecturePlate } from "@/components/studio/ArchitecturePlates";
import { Badge, Button } from "@/components/ui/primitives";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { formatDateLong, formatLifecycleLabel, getStudioContent } from "@/lib/studio-data";

const PRODUCT_ACCENT_BORDER: Record<"homeberry" | "dispersion" | "sentinel", string> = {
    homeberry: "border-l-[var(--product-homeberry)]",
    dispersion: "border-l-[var(--product-dispersion)]",
    sentinel: "border-l-[var(--product-sentinel)]",
};

const CORE_PRINCIPLES_PREVIEW = [
    {
        title: "Privacy and Trust",
        body: "People should own what they create. Personal data lives locally first and avoids unnecessary third-party dependency.",
    },
    {
        title: "Exhaust Native Solutions",
        body: "Use the operating system, local storage, and hardware capabilities before introducing extra infrastructure.",
    },
    {
        title: "Open Source What We Can",
        body: "Shared protocols, math libraries, and open course datasets benefit everyone without undermining honest commerce.",
    },
    {
        title: "Build to Endure",
        body: "Favor maintainable, economically sustainable tools with discoverable complexity over artificial rent.",
    },
];

export default function HomePage() {
    const { company, products, openWorks, articles, experiments } = getStudioContent();
    const featuredExperiment = experiments[0];

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 sm:px-6">
            {/* Editorial Studio Hero */}
            <section className="border-b border-border py-12 sm:py-16 lg:py-20">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                    <div className="lg:col-span-8 space-y-5">
                        <p className="section-kicker">
                            {company.name} · {company.location.display}
                        </p>
                        <h1 className="font-editorial text-4xl font-medium leading-[1.08] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
                            {company.tagline}
                        </h1>
                        <p className="max-w-2xl text-lg leading-relaxed text-ink-secondary">
                            {company.positioning} Designed and built in the{" "}
                            <span className="text-ink">{company.location.display}</span>.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Button asChild variant="primary" size="lg">
                                <Link href="/products">
                                    Explore our work
                                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button asChild variant="secondary" size="lg">
                                <Link href="/principles">Read our principles</Link>
                            </Button>
                        </div>
                    </div>

                    <aside className="lg:col-span-4 rounded-[var(--radius-md)] border border-border bg-surface p-5 space-y-3">
                        <p className="section-kicker">Studio Ledger</p>
                        <dl className="space-y-2.5 text-sm">
                            <div className="flex items-baseline justify-between gap-3 border-b border-border/70 pb-2">
                                <dt className="shrink-0 text-ink-muted">Structure</dt>
                                <dd className="text-right font-medium text-ink">
                                    Independent, Founder-Operated
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-3 border-b border-border/70 pb-2">
                                <dt className="shrink-0 text-ink-muted">Active Works</dt>
                                <dd className="text-right font-mono text-xs text-ink">
                                    Homeberry · Dispersion · Sentinel
                                </dd>
                            </div>
                            <div className="flex items-baseline justify-between gap-3">
                                <dt className="shrink-0 text-ink-muted">Posture</dt>
                                <dd className="text-right text-ink">{company.secondaryPositioning}</dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            </section>

            {/* Products Showcase — Editorial Works */}
            <section aria-labelledby="products-heading" className="border-b border-border py-14 sm:py-16">
                <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="section-kicker">Products &amp; Systems</p>
                        <h2
                            id="products-heading"
                            className="mt-1.5 font-editorial text-3xl font-medium tracking-tight text-ink"
                        >
                            Three distinct works, one engineering discipline.
                        </h2>
                    </div>
                    <Link
                        href="/products"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                    >
                        View full portfolio
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                </div>

                <div className="space-y-12">
                    {products.map((doc, idx) => {
                        const p = doc.frontmatter;
                        const reversed = idx % 2 === 1;
                        return (
                            <article
                                key={p.slug}
                                className={`grid gap-7 rounded-[var(--radius-md)] border border-border border-l-4 ${PRODUCT_ACCENT_BORDER[p.accentTheme]} bg-surface p-5 sm:p-7 lg:grid-cols-12 lg:items-center`}
                            >
                                <div className={`space-y-4 lg:col-span-6 ${reversed ? "lg:order-2" : ""}`}>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-mono text-xs text-ink-muted">0{idx + 1}</span>
                                        <Badge
                                            tone={
                                                p.lifecycleStatus === "personal-infrastructure"
                                                    ? "copper"
                                                    : "accent"
                                            }
                                        >
                                            {formatLifecycleLabel(p.lifecycleStatus)}
                                        </Badge>
                                    </div>

                                    <div>
                                        <h3 className="font-editorial text-3xl font-medium tracking-tight text-ink">
                                            <Link
                                                href={`/products/${p.slug}`}
                                                className="hover:text-accent hover:underline underline-offset-4"
                                            >
                                                {p.name}
                                            </Link>
                                        </h3>
                                        <p className="mt-1 font-editorial text-lg italic text-ink-secondary">
                                            {p.tagline}
                                        </p>
                                    </div>

                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {p.description}
                                    </p>

                                    <div className="flex flex-wrap gap-1.5">
                                        {p.platforms.map((platform) => (
                                            <span
                                                key={platform}
                                                className="rounded-[var(--radius-xs)] border border-border bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-ink-muted"
                                            >
                                                {platform}
                                            </span>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3 pt-1">
                                        <Button asChild variant="secondary" size="sm">
                                            <Link href={`/products/${p.slug}`}>
                                                Read product dossier
                                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                            </Link>
                                        </Button>
                                        {p.website ? (
                                            <a
                                                href={p.website}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                                            >
                                                {p.website.replace(/^https?:\/\//, "")}
                                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                            </a>
                                        ) : null}
                                    </div>
                                </div>

                                <div className={`lg:col-span-6 ${reversed ? "lg:order-1" : ""}`}>
                                    <ProductArchitecturePlate accentTheme={p.accentTheme} compact />
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Open Works & Shared Engineering */}
            <section aria-labelledby="open-works-heading" className="border-b border-border py-14 sm:py-16">
                <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="section-kicker">Open Works</p>
                        <h2
                            id="open-works-heading"
                            className="mt-1.5 font-editorial text-3xl font-medium tracking-tight text-ink"
                        >
                            Published specifications, math, and transport code.
                        </h2>
                    </div>
                    <Link
                        href="/open-works"
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                    >
                        Inspect all Open Works
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {openWorks.map((doc) => {
                        const w = doc.frontmatter;
                        return (
                            <article
                                key={w.slug}
                                className="flex flex-col justify-between rounded-[var(--radius-md)] border border-border bg-surface p-5"
                            >
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <Badge tone="neutral">{w.kind}</Badge>
                                        <span className="font-mono text-xs text-accent">{w.license}</span>
                                    </div>
                                    <h3 className="font-mono text-base font-medium text-ink">
                                        <Link
                                            href={`/open-works/${w.slug}`}
                                            className="hover:text-accent hover:underline"
                                        >
                                            {w.name}
                                        </Link>
                                    </h3>
                                    <p className="text-sm leading-relaxed text-ink-secondary">{w.summary}</p>
                                </div>
                                <div className="mt-5 flex items-center justify-between border-t border-border pt-3 text-xs">
                                    <span className="font-mono text-ink-muted">
                                        {w.languages.join(" · ")}
                                    </span>
                                    <a
                                        href={w.repositoryUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-mono text-accent hover:underline"
                                    >
                                        Source
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* Interactive Lab Preview */}
            {featuredExperiment ? (
                <section aria-labelledby="lab-heading" className="border-b border-border py-14 sm:py-16">
                    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                        <div className="max-w-2xl">
                            <p className="section-kicker">Interactive Lab · Rust &amp; WebAssembly</p>
                            <h2
                                id="lab-heading"
                                className="mt-1.5 font-editorial text-3xl font-medium tracking-tight text-ink"
                            >
                                {featuredExperiment.frontmatter.title}
                            </h2>
                            <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                                {featuredExperiment.frontmatter.summary}
                            </p>
                        </div>
                        <Link
                            href={`/lab/${featuredExperiment.frontmatter.slug}`}
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline"
                        >
                            Open full interactive Lab
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <ShotDispersionExplorer compact />
                </section>
            ) : null}

            {/* Field Notes & Operating Philosophy */}
            <section className="grid gap-12 py-14 sm:py-16 lg:grid-cols-12">
                <div className="lg:col-span-7 space-y-6">
                    <div className="flex items-end justify-between gap-4">
                        <div>
                            <p className="section-kicker">Field Notes</p>
                            <h2 className="mt-1.5 font-editorial text-3xl font-medium tracking-tight text-ink">
                                Notes from the workbench.
                            </h2>
                        </div>
                        <Link
                            href="/field-notes"
                            className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
                        >
                            All essays
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="divide-y divide-border border-y border-border">
                        {articles.map((article) => (
                            <article key={article.frontmatter.slug} className="py-5">
                                <div className="flex items-center gap-2 font-mono text-xs text-ink-muted">
                                    <time dateTime={article.frontmatter.publishedAt}>
                                        {formatDateLong(article.frontmatter.publishedAt)}
                                    </time>
                                    <span>·</span>
                                    <span className="uppercase">{article.frontmatter.category}</span>
                                    <span>·</span>
                                    <span>{article.readingTimeMinutes} min</span>
                                </div>
                                <h3 className="mt-1.5 font-editorial text-xl font-medium text-ink">
                                    <Link
                                        href={`/field-notes/${article.frontmatter.slug}`}
                                        className="hover:text-accent hover:underline underline-offset-4"
                                    >
                                        {article.frontmatter.title}
                                    </Link>
                                </h3>
                                <p className="mt-1.5 text-sm text-ink-secondary">
                                    {article.frontmatter.summary}
                                </p>
                            </article>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-5 space-y-5">
                    <div>
                        <p className="section-kicker">Operating Philosophy</p>
                        <h2 className="mt-1.5 font-editorial text-3xl font-medium tracking-tight text-ink">
                            How the work is held together.
                        </h2>
                    </div>

                    <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface">
                        {CORE_PRINCIPLES_PREVIEW.map((item) => (
                            <div key={item.title} className="p-4">
                                <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.body}</p>
                            </div>
                        ))}
                    </div>

                    <Button asChild variant="secondary" size="md">
                        <Link href="/principles">
                            Read all six operating principles
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </Button>
                </div>
            </section>
        </div>
    );
}
