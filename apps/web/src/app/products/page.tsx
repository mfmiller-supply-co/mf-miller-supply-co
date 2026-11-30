import { ArrowRight, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductArchitecturePlate } from "@/components/studio/ArchitecturePlates";
import { Badge, Button } from "@/components/ui/primitives";
import { formatLifecycleLabel, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Products",
    description: "Independent software built by M.F. Miller Supply Co.: Homeberry, Dispersion, and Sentinel.",
};

export default function ProductsPage() {
    const { products } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16">
            <header className="max-w-3xl border-b border-border pb-8">
                <p className="section-kicker">Product Portfolio</p>
                <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink">
                    Independent products built to endure.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    Each product maintains its own brand, domain, and commercial model while sharing the same
                    studio commitment to local ownership, native platform craft, and honest engineering.
                </p>
            </header>

            <div className="mt-10 space-y-12">
                {products.map((doc) => {
                    const p = doc.frontmatter;
                    return (
                        <article
                            key={p.slug}
                            className="grid gap-8 rounded-[var(--radius-md)] border border-border bg-surface p-6 sm:p-8 lg:grid-cols-12"
                        >
                            <div className="space-y-4 lg:col-span-6">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        tone={
                                            p.lifecycleStatus === "personal-infrastructure"
                                                ? "copper"
                                                : "accent"
                                        }
                                    >
                                        {formatLifecycleLabel(p.lifecycleStatus)}
                                    </Badge>
                                    <span className="font-mono text-xs text-ink-muted">
                                        Verified {p.lastVerifiedAt}
                                    </span>
                                </div>

                                <div>
                                    <h2 className="font-editorial text-3xl font-medium text-ink">
                                        <Link
                                            href={`/products/${p.slug}`}
                                            className="hover:text-accent hover:underline underline-offset-4"
                                        >
                                            {p.name}
                                        </Link>
                                    </h2>
                                    <p className="mt-1 font-editorial text-lg italic text-ink-secondary">
                                        {p.tagline}
                                    </p>
                                </div>

                                <p className="text-sm leading-relaxed text-ink-secondary">{p.description}</p>

                                <p className="text-xs leading-relaxed text-ink-muted">
                                    <strong className="text-ink-secondary">Current stage:</strong>{" "}
                                    {p.lifecycleNote}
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

                                <div className="flex flex-wrap items-center gap-3 pt-2">
                                    <Button asChild variant="primary" size="sm">
                                        <Link href={`/products/${p.slug}`}>
                                            Inspect product page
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
                                            Visit {p.website.replace(/^https?:\/\//, "")}
                                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                        </a>
                                    ) : null}
                                </div>
                            </div>

                            <div className="space-y-4 lg:col-span-6">
                                <ProductArchitecturePlate accentTheme={p.accentTheme} />
                                <ul className="grid gap-2.5 sm:grid-cols-2">
                                    {p.features.slice(0, 2).map((feat) => (
                                        <li
                                            key={feat.title}
                                            className="rounded-[var(--radius-sm)] border border-border bg-bg/60 p-3"
                                        >
                                            <div className="text-xs font-semibold text-ink">{feat.title}</div>
                                            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                                                {feat.summary}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </article>
                    );
                })}
            </div>
        </div>
    );
}
