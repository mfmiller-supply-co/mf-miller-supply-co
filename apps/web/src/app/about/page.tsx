import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Button } from "@/components/ui/primitives";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "About",
    description:
        "About M.F. Miller Supply Co., founder Matt Miller, and our long-term commitment to building an independent software studio in the Lehigh Valley, Pennsylvania.",
};

export default function AboutPage() {
    const { company } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-14">
            <header className="max-w-3xl border-b border-border pb-8 space-y-4">
                <p className="section-kicker">About the Studio</p>
                <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink sm:text-5xl">
                    An independent workshop for enduring software.
                </h1>
                <p className="text-lg leading-relaxed text-ink-secondary">
                    {company.name} is an independent, founder-operated software studio based in the{" "}
                    <strong className="text-ink">{company.location.display}</strong>. We design, engineer, and
                    supply practical tools for everyday life—and publish open specifications wherever shared
                    infrastructure serves everyone.
                </p>
            </header>

            <section className="grid gap-10 lg:grid-cols-12">
                <div className="studio-prose lg:col-span-7">
                    <h2>Why a Supply Company?</h2>
                    <p>
                        We are not a venture-backed startup, a freelance agency, or an AI consultancy. The
                        name <strong>M.F. Miller Supply Co.</strong> reflects a simple craft ethos: make
                        useful things, stand behind how they are built, respect the people who rely on them,
                        and keep the business healthy enough to support them for decades.
                    </p>
                    <p>
                        Each product—<Link href="/products/homeberry">Homeberry</Link>,{" "}
                        <Link href="/products/dispersion">Dispersion</Link>, and{" "}
                        <Link href="/products/sentinel">Sentinel</Link>—has its own domain, purpose, and
                        visual voice. M.F. Miller Supply Co. provides the shared engineering discipline,
                        organizational continuity, and long-term home behind them.
                    </p>

                    <h2>The Founder</h2>
                    <p>
                        <strong>{company.founder.name}</strong> is an end-to-end software engineer, systems
                        builder, product thinker, and independent founder. His work spans native Apple
                        platforms (Swift 6, SwiftUI, UIKit, AppKit, Apple Maps Metal, Vision OCR), Rust
                        systems programming (local-first CRDT/SQLite storage engines, numerical simulation,
                        HomeKit HAP-IP bridges, zero-knowledge TLS relays), command-line tooling, and web
                        architecture.
                    </p>
                    <p>
                        His playful personal site and older development experiments continue to live at{" "}
                        <a href={company.founder.personalSite} target="_blank" rel="noopener noreferrer">
                            sandybridge.io
                        </a>
                        . M.F. Miller Supply Co. is the mature commercial and engineering home for the
                        products and open works built to stand on their own.
                    </p>

                    <h2>Long-Term Ambition in the Lehigh Valley</h2>
                    <p>
                        Today, M.F. Miller Supply Co. is accurately and proudly a single founder-operated
                        studio. We do not inflate headcount, revenue, or institutional partnerships.
                    </p>
                    <p>
                        Over the long term, the ambition is to grow a profitable, self-sustaining software
                        company rooted in Pennsylvania&rsquo;s Lehigh Valley—one that can eventually hire
                        engineers, establish paid apprenticeship programs, collaborate with local schools, and
                        create real careers for talented people whose practical capabilities exceed their
                        traditional credentials.
                    </p>
                    <p>
                        That future is an ambition, not an existing program. Earning it starts by shipping
                        genuinely useful software and operating with discipline.
                    </p>
                </div>

                <aside className="space-y-5 lg:col-span-5">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="section-kicker">Studio Record</h2>
                            <Badge tone="accent">Independent</Badge>
                        </div>
                        <dl className="space-y-3 text-sm">
                            <div className="border-b border-border/70 pb-2.5">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Studio</dt>
                                <dd className="mt-0.5 font-medium text-ink">{company.name}</dd>
                            </div>
                            <div className="border-b border-border/70 pb-2.5">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Founder</dt>
                                <dd className="mt-0.5 text-ink">
                                    {company.founder.name} ({company.founder.role})
                                </dd>
                            </div>
                            <div className="border-b border-border/70 pb-2.5">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">Location</dt>
                                <dd className="mt-0.5 text-ink">{company.location.display}</dd>
                            </div>
                            <div className="border-b border-border/70 pb-2.5">
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Operating Model
                                </dt>
                                <dd className="mt-0.5 text-ink-secondary">
                                    Self-funded, founder-operated, product-led software studio
                                </dd>
                            </div>
                            <div>
                                <dt className="font-mono text-[0.7rem] uppercase text-ink-muted">
                                    Verified Links
                                </dt>
                                <dd className="mt-2 flex flex-col gap-1.5">
                                    <a
                                        href={company.founder.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                                    >
                                        github.com/thesandybridge
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                    <a
                                        href={company.founder.personalSite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                                    >
                                        sandybridge.io
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                </dd>
                            </div>
                        </dl>
                    </div>

                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 space-y-3">
                        <h2 className="section-kicker">Continue Reading</h2>
                        <p className="text-sm text-ink-secondary">
                            Read the six operating principles that govern every product, open-source
                            specification, and architectural decision in this repository.
                        </p>
                        <div className="flex flex-wrap gap-2 pt-1">
                            <Button asChild variant="primary" size="sm">
                                <Link href="/principles">Operating Principles</Link>
                            </Button>
                            <Button asChild variant="secondary" size="sm">
                                <Link href="/contact">Direct Contact</Link>
                            </Button>
                        </div>
                    </div>
                </aside>
            </section>
        </div>
    );
}
