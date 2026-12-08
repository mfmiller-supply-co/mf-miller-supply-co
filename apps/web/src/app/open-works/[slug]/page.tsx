import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge, Button } from "@/components/ui/primitives";
import { formatLifecycleLabel, getStudioContent } from "@/lib/studio-data";

export function generateStaticParams() {
    const { openWorks } = getStudioContent();
    return openWorks.map((w) => ({ slug: w.frontmatter.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const { openWorks } = getStudioContent();
    const doc = openWorks.find((w) => w.frontmatter.slug === slug);
    if (!doc) {
        return { title: "Open Work Not Found" };
    }
    const ogImage = `/og/open-works-${doc.frontmatter.slug}.png`;
    return {
        title: doc.frontmatter.name,
        description: doc.frontmatter.summary,
        openGraph: {
            type: "website",
            title: `${doc.frontmatter.name} — Open Works`,
            description: doc.frontmatter.summary,
            images: [
                {
                    url: ogImage,
                    width: 1200,
                    height: 630,
                    alt: `${doc.frontmatter.name} — Open Works`,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title: `${doc.frontmatter.name} — Open Works`,
            description: doc.frontmatter.summary,
            images: [ogImage],
        },
    };
}

export default async function OpenWorkDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const content = getStudioContent();
    const doc = content.openWorks.find((w) => w.frontmatter.slug === slug);
    if (!doc) {
        notFound();
    }

    const w = doc.frontmatter;
    const parentProduct = w.parentProduct
        ? content.products.find((p) => p.frontmatter.slug === w.parentProduct)
        : undefined;

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14">
            <Link
                href="/open-works"
                className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Back to Open Works
            </Link>

            <header className="glass-panel mt-4 grid gap-8 rounded-2xl p-6 sm:mt-6 sm:p-8 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="neutral">{w.kind}</Badge>
                        <Badge tone="accent">{w.license} License</Badge>
                        <Badge tone="outline">{formatLifecycleLabel(w.lifecycleStatus)}</Badge>
                    </div>
                    <h1 className="font-mono text-3xl font-medium tracking-tight text-ink sm:text-4xl">
                        {w.name}
                    </h1>
                    <p className="max-w-2xl text-base leading-relaxed text-ink-secondary">{w.summary}</p>
                    <div className="flex flex-wrap gap-3 pt-1">
                        <Button asChild variant="primary" size="md">
                            <a href={w.repositoryUrl} target="_blank" rel="noopener noreferrer">
                                View on GitHub
                                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        </Button>
                        {parentProduct ? (
                            <Button asChild variant="secondary" size="md">
                                <Link href={`/products/${parentProduct.frontmatter.slug}`}>
                                    Part of {parentProduct.frontmatter.name}
                                </Link>
                            </Button>
                        ) : null}
                    </div>
                </div>

                <aside className="rounded-[var(--radius-md)] border border-border bg-surface p-5 lg:col-span-4 space-y-3 text-sm">
                    <h2 className="section-kicker">Metadata</h2>
                    <dl className="space-y-2.5">
                        <div className="flex justify-between border-b border-border/70 pb-2">
                            <dt className="text-ink-muted">License</dt>
                            <dd className="font-mono text-ink">{w.license}</dd>
                        </div>
                        <div className="flex justify-between border-b border-border/70 pb-2">
                            <dt className="text-ink-muted">Formats</dt>
                            <dd className="font-mono text-xs text-ink">{w.languages.join(", ")}</dd>
                        </div>
                        <div className="flex justify-between">
                            <dt className="text-ink-muted">Last Verified</dt>
                            <dd className="font-mono text-xs text-ink">{w.lastVerifiedAt}</dd>
                        </div>
                    </dl>
                </aside>
            </header>

            {w.visuals.length > 0 ? (
                <section aria-label="Verified captures" className="mt-10 space-y-4">
                    <h2 className="section-kicker">Verified Captures</h2>
                    <div
                        className={`grid gap-6 ${
                            w.visuals.some((v) => v.height > v.width) ? "md:grid-cols-2" : "md:grid-cols-2"
                        }`}
                    >
                        {w.visuals.map((visual) => {
                            const isPortrait = visual.height > visual.width;
                            return (
                                <figure
                                    key={visual.src}
                                    className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface"
                                >
                                    <div
                                        className={
                                            isPortrait
                                                ? "flex flex-1 items-center justify-center bg-surface-subtle p-4"
                                                : "flex flex-1 items-center justify-center bg-surface-subtle"
                                        }
                                    >
                                        <img
                                            src={visual.src}
                                            alt={visual.alt}
                                            width={visual.width}
                                            height={visual.height}
                                            loading="lazy"
                                            decoding="async"
                                            className={
                                                isPortrait
                                                    ? "block h-auto w-full max-w-[230px] rounded-[20px] border border-border-strong shadow-[var(--shadow-device)]"
                                                    : "block h-full w-full object-cover"
                                            }
                                        />
                                    </div>
                                    <figcaption className="border-t border-border px-4 py-3 text-xs leading-relaxed text-ink-secondary">
                                        {visual.caption}
                                    </figcaption>
                                </figure>
                            );
                        })}
                    </div>
                </section>
            ) : null}

            <div className="mt-10 grid gap-10 lg:grid-cols-12">
                <div className="studio-prose lg:col-span-8" dangerouslySetInnerHTML={{ __html: doc.html }} />

                <aside className="space-y-5 lg:col-span-4">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                        <h2 className="section-kicker mb-3">Key Technical Properties</h2>
                        <ul className="space-y-2.5 text-xs leading-relaxed text-ink-secondary list-disc pl-4">
                            {w.highlights.map((h) => (
                                <li key={h}>{h}</li>
                            ))}
                        </ul>
                    </div>
                </aside>
            </div>
        </div>
    );
}
