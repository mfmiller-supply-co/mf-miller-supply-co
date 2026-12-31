import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "About",
    description:
        "About M.F. Miller Supply Co., founder Matt Miller, and building an independent software studio in the Lehigh Valley, Pennsylvania.",
};

export default function AboutPage() {
    const { company } = getStudioContent();
    const studioGithubUrl =
        company.links.find((l) => l.label === "GitHub")?.url ?? "https://github.com/mfmiller-supply-co";

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="05 / About"
                title="M.F. Miller Supply Co."
                description={
                    <>
                        An independent, founder-operated software studio based in Pennsylvania&rsquo;s{" "}
                        <strong className="font-medium text-ink">{company.location.region}</strong>. We build
                        practical software for everyday life and publish open specifications where shared
                        infrastructure makes sense.
                    </>
                }
                metaLabel="Studio"
                metaValue={`${company.founder.name} · Est. ${company.establishedYear}`}
            />

            <section className="grid gap-12 lg:grid-cols-12">
                <div className="studio-prose lg:col-span-7">
                    <h2>Why &ldquo;Supply Co.&rdquo;</h2>
                    <p>
                        We are not a venture-backed startup, a freelance shop, or a consultancy. A supply
                        company makes useful things and stands behind how they hold up. Software is our
                        material.
                    </p>
                    <p>
                        <Link href="/products/homeberry">Homeberry</Link>,{" "}
                        <Link href="/products/dispersion">Dispersion</Link>, and{" "}
                        <Link href="/products/sentinel">Sentinel</Link> each keep their own name, identity,
                        and release pace. M.F. Miller Supply Co. is the company that builds and maintains
                        them.
                    </p>

                    <h2>Founder</h2>
                    <p>
                        <strong>{company.founder.name}</strong> is an end-to-end software engineer, systems
                        builder, and product founder working across native Apple platforms (Swift 6, SwiftUI,
                        UIKit, AppKit, Apple Maps Metal, Vision OCR), Rust systems programming (local-first
                        SQLite/CRDT storage engines, numerical simulation, HomeKit HAP-IP bridges, self-hosted
                        household sync hubs), command-line tools, and web architecture.
                    </p>
                    <p>
                        His personal site and older technical notes remain at{" "}
                        <a href={company.founder.personalSite} target="_blank" rel="noopener noreferrer">
                            sandybridge.io
                        </a>
                        .
                    </p>

                    <h2>Long-Term Ambition</h2>
                    <p>
                        Right now, M.F. Miller Supply Co. is a one-person studio. We do not inflate headcount,
                        customer numbers, or partnerships.
                    </p>
                    <p>
                        Over the long term, the goal is to grow a profitable, self-funded software business in
                        the Lehigh Valley—one that can eventually hire engineers, run paid apprenticeships,
                        work with local schools, and create opportunities for capable people whose skills
                        exceed their paper credentials. That is an ambition to earn through shipped products,
                        not an existing program.
                    </p>
                </div>

                <aside className="lg:col-span-5">
                    <div className="glass-panel rounded-2xl p-5 sm:p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-border pb-3 font-mono text-[0.68rem] uppercase tracking-[0.14em]">
                            <span className="text-copper">Studio Profile</span>
                            <span className="text-ink-muted">Est. {company.establishedYear}</span>
                        </div>
                        <dl className="divide-y divide-border text-sm">
                            <div className="py-3 first:pt-0">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Company</dt>
                                <dd className="mt-1 font-medium text-ink">{company.name}</dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Legal Entity
                                </dt>
                                <dd className="mt-1 text-ink">
                                    M. F. Miller Supply Co{" "}
                                    <span className="text-ink-secondary">
                                        (Pennsylvania Limited Liability Company)
                                    </span>
                                </dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Founder</dt>
                                <dd className="mt-1 text-ink">
                                    {company.founder.name} (
                                    <a
                                        href={company.founder.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-mono text-xs text-accent hover:underline"
                                    >
                                        @{company.founder.handle}
                                    </a>
                                    ) · {company.founder.role}
                                </dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Location</dt>
                                <dd className="mt-1 text-ink">{company.location.display}</dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Structure
                                </dt>
                                <dd className="mt-1 text-ink-secondary">
                                    Pennsylvania LLC · self-funded, founder-operated, product-led
                                </dd>
                            </div>
                            <div className="py-3">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Links</dt>
                                <dd className="mt-2 flex flex-col gap-1.5 font-mono text-xs">
                                    <a
                                        href={studioGithubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-accent hover:underline"
                                    >
                                        {studioGithubUrl.replace(/^https?:\/\//, "")}
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                    <a
                                        href="https://github.com/mfmiller-supply-co/mf-miller-supply-co"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-accent hover:underline"
                                    >
                                        mfmiller-supply-co/mf-miller-supply-co
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                    <a
                                        href={company.founder.personalSite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-accent hover:underline"
                                    >
                                        sandybridge.io
                                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </a>
                                    <Link
                                        href="/contact"
                                        className="text-ink-secondary hover:text-ink underline underline-offset-4 pt-1"
                                    >
                                        Direct contact →
                                    </Link>
                                </dd>
                            </div>
                        </dl>
                    </div>
                </aside>
            </section>
        </div>
    );
}
