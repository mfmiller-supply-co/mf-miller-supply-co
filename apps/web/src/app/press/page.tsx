import { Rss } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon } from "@/components/ui/icons";
import { Badge, BentoCell, BentoGrid, Button, SectionKicker } from "@/components/ui/primitives";
import {
    type BoilerplateBlock,
    CopyEmailButton,
    PressBrandAssets,
    PressCopyBlocks,
} from "@/features/press/PressKitInteractive";
import { getSiteUrl, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Press & Media Kit",
    description:
        "Official studio fact sheet, copyable boilerplate and founder bio, downloadable SVG and PNG brand assets, press contact, and tracker-free RSS and JSON feeds for M.F. Miller Supply Co.",
    alternates: {
        canonical: "/press",
    },
};

export default function PressPage() {
    const { company, products, openWorks } = getStudioContent();
    const siteUrl = getSiteUrl();

    const homeberry = products.find((p) => p.frontmatter.slug === "homeberry");
    const dispersion = products.find((p) => p.frontmatter.slug === "dispersion");
    const sentinel = products.find((p) => p.frontmatter.slug === "sentinel");
    const faro = openWorks.find((w) => w.frontmatter.slug === "faro");
    const prism = openWorks.find((w) => w.frontmatter.slug === "prism");

    const studioFacts = [
        { label: "Studio Name", value: company.legalDisplayName },
        { label: "Founded", value: `${company.establishedYear} · ${company.location.display}` },
        { label: "Structure", value: "Independent, founder-operated software studio" },
        { label: "Founder", value: `${company.founder.name} (@${company.founder.handle})` },
        { label: "Focus", value: "Native Apple apps, Rust systems, local-first & open-source tools" },
        {
            label: "Privacy Posture",
            value: "Zero trackers, zero third-party cookies, zero mandatory accounts",
        },
        { label: "Website", value: "mfmillersupplyco.com" },
        { label: "Press Contact", value: company.contactEmail },
    ];

    const highlightedWorks = [
        {
            name: homeberry?.frontmatter.name ?? "Homeberry",
            kind: "Product",
            href: "/products/homeberry",
            summary:
                homeberry?.frontmatter.tagline ??
                "A private workspace for family life across iPhone, iPad, Mac, and optional encrypted Hub.",
        },
        {
            name: dispersion?.frontmatter.name ?? "Dispersion",
            kind: "Product",
            href: "/products/dispersion",
            summary:
                dispersion?.frontmatter.tagline ??
                "An intelligent, probability-first golf companion with MIT-licensed dispersion math and open course specs.",
        },
        {
            name: sentinel?.frontmatter.name ?? "Sentinel",
            kind: "Product · Apache-2.0",
            href: "/products/sentinel",
            summary:
                sentinel?.frontmatter.tagline ??
                "Open-source household infrastructure control plane, 3D digital twin, and PoE weather telemetry.",
        },
        {
            name: "Faro",
            kind: "Open Work · MIT",
            href: "/open-works/faro",
            summary:
                faro?.frontmatter.summary ??
                "Terminal-first browser debugging workbench in Rust capturing CDP telemetry into local SQLite.",
        },
        {
            name: "Prism",
            kind: "Open Work · MIT",
            href: "/open-works/prism",
            summary:
                prism?.frontmatter.summary ??
                "Keyboard-driven desktop Markdown vault sidebar built with Tauri 2, React, and Rust.",
        },
    ];

    const boilerplateBlocks: BoilerplateBlock[] = [
        {
            id: "boilerplate-short",
            kicker: "01 // SHORT DESCRIPTION",
            title: "One-Sentence Studio Boilerplate",
            usageNote: "Ideal for mentions, directories, and podcast notes",
            copyTestId: "copy-boilerplate-short",
            text: `${company.legalDisplayName} is an independent software studio founded by ${company.founder.name} in ${company.location.display}, building local-first native apps, open-source developer tools, and household infrastructure with zero trackers.`,
        },
        {
            id: "boilerplate-medium",
            kicker: "02 // MEDIUM DESCRIPTION",
            title: "Editorial Studio Boilerplate",
            usageNote: "Ideal for feature articles, release roundups, and profiles",
            copyTestId: "copy-boilerplate-medium",
            text: `Founded in ${company.establishedYear} in ${company.location.display} by software engineer ${company.founder.name}, ${company.legalDisplayName} is an independent, founder-operated software studio focused on durable, local-first tools for everyday life. The studio builds Homeberry (a private workspace for family life across Apple platforms), Dispersion (a probability-first golf companion with MIT-licensed dispersion math and open course specifications), and Sentinel (an Apache-2.0 self-hosted household infrastructure control plane and 3D digital twin suite), alongside open-source developer tools including Faro and Prism. Every product and website operated by the studio avoids tracking scripts, behavioral telemetry, and third-party cookies.`,
        },
        {
            id: "founder-bio",
            kicker: "03 // FOUNDER BIO",
            title: `${company.founder.name} — Founder & Principal Software Engineer`,
            usageNote: "Approved speaker, author, and interview bio",
            copyTestId: "copy-founder-bio",
            text: `${company.founder.name} (@${company.founder.handle}) is the founder and principal software engineer of ${company.legalDisplayName}, based in ${company.location.display}. He builds end-to-end software across native Apple platforms (Swift, SwiftUI, AppKit, Metal), Rust systems, WebAssembly, and local-first infrastructure, publishing core protocols, math libraries, and developer tools under permissive open-source licenses.`,
        },
    ];

    const feedEndpoints = [
        {
            label: "Field Notes RSS 2.0",
            href: "/rss.xml",
            format: "application/rss+xml",
            summary: "Engineering essays, design rationales, and systems architecture notes.",
        },
        {
            label: "Studio Changelog RSS 2.0",
            href: "/changelog/rss.xml",
            format: "application/rss+xml",
            summary: "Published releases, open-source specifications, and studio milestones.",
        },
        {
            label: "Unified JSON Feed 1.1",
            href: "/feed.json",
            format: "application/feed+json",
            summary: "Combined Field Notes and Changelog updates in structured JSON Feed 1.1.",
        },
        {
            label: "Combined Atom 1.0",
            href: "/atom.xml",
            format: "application/atom+xml",
            summary: "Full studio timeline in Atom 1.0 format.",
        },
    ];

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="14 / Press & Media"
                title="Press & Media Kit"
                description="Verified studio facts, copy-ready boilerplate and founder bio, downloadable vector and PNG brand marks, direct press contact, and tracker-free syndication feeds."
                metaLabel="Established"
                metaValue={`${company.establishedYear} · ${company.location.display}`}
            />

            {/* 01 — Studio Fact Sheet */}
            <section aria-labelledby="fact-sheet-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="fact-sheet-heading">01 // Studio Fact Sheet</h2>
                </SectionKicker>

                <BentoGrid className="lg:grid-cols-12 shadow-[var(--shadow-glass)]">
                    <BentoCell className="p-6 sm:p-8 lg:col-span-5">
                        <div className="space-y-5">
                            <div className="space-y-1">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    AT A GLANCE
                                </span>
                                <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                    {company.legalDisplayName}
                                </h3>
                            </div>

                            <dl className="divide-y divide-border text-sm">
                                {studioFacts.map((fact) => (
                                    <div
                                        key={fact.label}
                                        className="grid grid-cols-1 gap-1 py-2.5 sm:grid-cols-12 sm:gap-3"
                                    >
                                        <dt className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted sm:col-span-4 sm:pt-0.5">
                                            {fact.label}
                                        </dt>
                                        <dd className="text-ink-secondary tabular-nums sm:col-span-8">
                                            {fact.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </BentoCell>

                    <BentoCell className="p-6 sm:p-8 lg:col-span-7">
                        <div className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="space-y-1">
                                    <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                        SOFTWARE &amp; OPEN WORKS
                                    </span>
                                    <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                        Products &amp; Notable Releases
                                    </h3>
                                </div>
                                <Badge tone="accent">Zero Trackers</Badge>
                            </div>

                            <ul className="divide-y divide-border">
                                {highlightedWorks.map((work) => (
                                    <li key={work.name} className="py-3.5 first:pt-0 last:pb-0">
                                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                                            <Link
                                                href={work.href}
                                                className="font-editorial text-lg font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                                            >
                                                {work.name}
                                            </Link>
                                            <span className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                                {work.kind}
                                            </span>
                                        </div>
                                        <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
                                            {work.summary}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </BentoCell>
                </BentoGrid>
            </section>

            {/* 02 — Official Boilerplate & Founder Bio */}
            <section aria-labelledby="boilerplate-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="boilerplate-heading">02 // Official Boilerplate &amp; Founder Bio</h2>
                </SectionKicker>

                <PressCopyBlocks blocks={boilerplateBlocks} />
            </section>

            {/* 03 — Downloadable Brand Assets */}
            <section aria-labelledby="brand-assets-heading" className="space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <SectionKicker>
                        <h2 id="brand-assets-heading">03 // Downloadable Brand Assets</h2>
                    </SectionKicker>
                    <span className="font-mono text-xs text-ink-muted">
                        Direct SVG &amp; PNG downloads · Dark &amp; Light surfaces
                    </span>
                </div>

                <PressBrandAssets siteUrl={siteUrl} />
            </section>

            {/* 04 — Press Contact & Tracker-Free Feeds */}
            <section aria-labelledby="press-contact-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="press-contact-heading">04 // Press Contact &amp; Tracker-Free Feeds</h2>
                </SectionKicker>

                <BentoGrid className="md:grid-cols-12 shadow-[var(--shadow-glass)]">
                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-6">
                        <div className="space-y-3">
                            <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                DIRECT CORRESPONDENCE
                            </span>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                Media Inquiries &amp; Review Access
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                All press inquiries, interview requests, high-resolution product screenshot
                                requests, and TestFlight review access notes go directly to{" "}
                                {company.founder.name} in the {company.location.display}.
                            </p>
                            <p className="pt-1 font-mono text-sm text-ink">
                                <a
                                    href={`mailto:${company.contactEmail}?subject=Press%20Inquiry`}
                                    className="inline-flex items-center gap-2 underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                                >
                                    <MailIcon className="h-4 w-4 text-accent" />
                                    {company.contactEmail}
                                </a>
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Button asChild variant="primary" size="md">
                                    <a href={`mailto:${company.contactEmail}?subject=Press%20Inquiry`}>
                                        <MailIcon className="h-4 w-4" />
                                        Email Press Contact
                                    </a>
                                </Button>
                                <CopyEmailButton email={company.contactEmail} />
                            </div>

                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-xs">
                                <Link
                                    href="/support"
                                    className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                                >
                                    Support →
                                </Link>
                                <Link
                                    href="/changelog"
                                    className="text-ink-secondary underline underline-offset-4 hover:text-ink"
                                >
                                    Changelog
                                </Link>
                                <Link
                                    href="/field-notes"
                                    className="text-ink-secondary underline underline-offset-4 hover:text-ink"
                                >
                                    Field Notes
                                </Link>
                                <Link
                                    href="/contact"
                                    className="text-ink-secondary underline underline-offset-4 hover:text-ink"
                                >
                                    Contact Form
                                </Link>
                                <a
                                    href="/md/press.md"
                                    className="text-ink-muted underline underline-offset-4 hover:text-ink"
                                >
                                    press.md
                                </a>
                            </div>
                        </div>
                    </BentoCell>

                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-6">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    SYNDICATION
                                </span>
                                <Badge tone="neutral">RSS 2.0 · JSON Feed 1.1</Badge>
                            </div>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                Tracker-Free Studio Feeds
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                Follow published Field Notes and release milestones directly in any feed
                                reader. Every feed is generated statically at build time with zero tracking
                                redirects, pixels, or cookies.
                            </p>

                            <ul className="divide-y divide-border pt-1">
                                {feedEndpoints.map((feed) => (
                                    <li
                                        key={feed.href}
                                        className="flex flex-col gap-1 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="min-w-0">
                                            <a
                                                href={feed.href}
                                                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                                            >
                                                <Rss
                                                    className="h-3.5 w-3.5 shrink-0 text-accent"
                                                    aria-hidden="true"
                                                />
                                                {feed.label}
                                            </a>
                                            <p className="mt-0.5 text-xs text-ink-muted">{feed.summary}</p>
                                        </div>
                                        <a
                                            href={feed.href}
                                            className="shrink-0 font-mono text-xs text-accent hover:underline"
                                        >
                                            {feed.href}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 font-mono text-xs text-ink-muted">
                            <Link
                                href="/about"
                                className="inline-flex items-center gap-1 text-ink-secondary hover:text-ink"
                            >
                                About the Studio
                                <ArrowRightIcon className="h-3.5 w-3.5" />
                            </Link>
                            <a
                                href="/llms.txt"
                                className="inline-flex items-center gap-1 text-ink-muted hover:text-ink"
                            >
                                llms.txt
                                <ArrowUpRightIcon className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </BentoCell>
                </BentoGrid>
            </section>
        </div>
    );
}
