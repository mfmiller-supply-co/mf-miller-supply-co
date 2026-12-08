import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { ArrowRightIcon } from "@/components/ui/icons";
import { formatDateLong, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Now",
    description:
        "What Matt Miller and M.F. Miller Supply Co. are actively building on the bench right now in Pennsylvania's Lehigh Valley.",
};

const ACTIVE_BENCH = [
    {
        code: "01 // ACTIVE",
        title: "Homeberry — Preparing Build 242 for Wider Release",
        body: "Polishing end-to-end encrypted iCloud Shared Sync, optional zero-knowledge Cloud Hub, Family Map & Apple Maps Co-Pilot, and single-executable Homeberry Hub native installers across iPhone, iPad, Mac, Linux, and Windows.",
        links: [
            { href: "/products/homeberry", label: "Product dossier" },
            { href: "/contact?topic=homeberry&intent=beta", label: "Request beta access" },
        ],
    },
    {
        code: "02 // ACTIVE",
        title: "Sentinel — Open-Source Control Plane, 3D Studio & PoE Weather",
        body: "All three Sentinel repositories (sentinel, sentinel-studio, and sentinel-weather-station) are now public under Apache-2.0, paired with the zero-PII Alder Ridge House .stwin v1.2.0 local demo sandbox.",
        links: [
            { href: "/products/sentinel", label: "Product dossier" },
            { href: "/open-works/sentinel-studio", label: "Sentinel Studio" },
            { href: "/open-works/sentinel-weather-station", label: "PoE Weather Station" },
        ],
    },
    {
        code: "03 // ACTIVE",
        title: "Dispersion — Native iOS & Apple Watch Caddie",
        body: "Iterating on on-course GPS yardages, Apple Watch round sync, and bivariate shot dispersion visuals built on our MIT-licensed dispersion-math library and Open Course Atlas v2 geometry schemas.",
        links: [
            { href: "/products/dispersion", label: "Product dossier" },
            { href: "/contact?topic=dispersion&intent=beta", label: "Request beta access" },
        ],
    },
    {
        code: "04 // STEADY",
        title: "Open Works & Systems Writing",
        body: "Maintaining our public open-source repositories across mfmiller-supply-co, homeberry-app, and dispersion-app—including Faro and Prism—while documenting real architectural trade-offs under Field Notes.",
        links: [
            { href: "/open-works", label: "Browse Open Works" },
            { href: "/field-notes", label: "Read Field Notes" },
        ],
    },
] as const;

export default function NowPage() {
    const { company, releases } = getStudioContent();
    const recentReleases = releases.slice(0, 3);

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="09 / Now"
                title="On the bench."
                description={`A quiet, dated snapshot of what ${company.founder.name} is actively building and shipping at ${company.name} in Pennsylvania's ${company.location.region}.`}
                metaLabel="Last Updated"
                metaValue="December 2026"
            />

            <section aria-labelledby="active-bench-heading" className="space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 id="active-bench-heading" className="section-kicker">
                            Current Focus
                        </h2>
                        <p className="mt-1 text-sm text-ink-secondary">
                            Updated when studio priorities actually move—not on an algorithmic posting
                            cadence.
                        </p>
                    </div>
                    <Link
                        href="/colophon"
                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline underline-offset-4"
                    >
                        How this site is built
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="heritage-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                    {ACTIVE_BENCH.map((item) => (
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

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border/80 pt-3.5 font-mono text-xs">
                                {item.links.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                                    >
                                        {link.label}
                                        <ArrowRightIcon className="h-3.5 w-3.5" />
                                    </Link>
                                ))}
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section aria-labelledby="recently-shipped-heading" className="space-y-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <h2 id="recently-shipped-heading" className="section-kicker">
                        Recently Shipped
                    </h2>
                    <Link
                        href="/changelog"
                        className="inline-flex items-center gap-1 font-mono text-xs text-ink-muted hover:text-ink"
                    >
                        Full changelog
                        <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                </div>

                <div className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                    {recentReleases.map(({ frontmatter: r }) => (
                        <div
                            key={r.id}
                            className="heritage-cell grid gap-3 p-5 sm:p-6 md:grid-cols-12 md:items-baseline"
                        >
                            <div className="font-mono text-xs text-ink-muted md:col-span-3">
                                <span className="text-copper">{r.version}</span> · {formatDateLong(r.date)}
                            </div>
                            <div className="space-y-1 md:col-span-9">
                                <div className="font-editorial text-lg font-medium text-ink">{r.title}</div>
                                <p className="text-sm leading-relaxed text-ink-secondary">{r.summary}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="glass-panel flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <p className="font-mono text-xs uppercase tracking-wider text-copper">Direct Note</p>
                    <p className="text-sm text-ink-secondary">
                        Interested in testing Homeberry or Dispersion, or want to compare notes on local-first
                        Rust and Apple systems?
                    </p>
                </div>
                <Link
                    href="/contact"
                    className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-accent-border bg-accent-fill px-4 font-mono text-xs font-medium text-accent-ink transition-all hover:brightness-110 sm:min-h-0 sm:h-9"
                >
                    Write directly
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
            </section>
        </div>
    );
}
