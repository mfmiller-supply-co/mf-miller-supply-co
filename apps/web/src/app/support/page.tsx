import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { ArrowRightIcon, ArrowUpRightIcon, MailIcon } from "@/components/ui/icons";
import { Badge, BentoCell, BentoGrid, Button, SectionKicker, StatusNotice } from "@/components/ui/primitives";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Support",
    description:
        "Direct product support for Homeberry, Dispersion, Sentinel, and M.F. Miller Supply Co. open works—plus live service status, response cadence, and responsible security disclosure.",
};

function toIssuesUrl(repoUrl: string): string {
    return `${repoUrl.replace(/\/+$/, "")}/issues`;
}

function repoShortName(repoUrl: string): string {
    const clean = repoUrl.replace(/\/+$/, "");
    const parts = clean.split("/");
    return parts[parts.length - 1] ?? clean;
}

export default function SupportPage() {
    const { company, products, openWorks } = getStudioContent();
    const statusUrl =
        company.links.find((link) => link.label === "Status")?.url ?? "https://status.mfmillersupplyco.com";
    const studioGithubUrl =
        company.links.find((link) => link.label === "GitHub")?.url ?? company.founder.githubUrl;

    const homeberry = products.find((product) => product.frontmatter.slug === "homeberry");
    const dispersion = products.find((product) => product.frontmatter.slug === "dispersion");
    const sentinel = products.find((product) => product.frontmatter.slug === "sentinel");

    const homeberryIssueRepos = (homeberry?.frontmatter.publicRepositories ?? []).filter(
        (repo) => !repo.url.endsWith("homeberry-hub-releases"),
    );
    const dispersionIssueRepos = dispersion?.frontmatter.publicRepositories ?? [];
    const sentinelIssueRepos = sentinel?.frontmatter.publicRepositories ?? [];

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="13 / Support"
                title="Product Support"
                description="Direct help from the founder who writes and maintains the software. Reach out for Homeberry, Dispersion, Sentinel, or any published open work—no automated ticket queues, chatbots, or tracking telemetry."
                metaLabel="Response Cadence"
                metaValue="1–2 Business Days · Direct Inbox"
            />

            <section aria-labelledby="direct-support-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="direct-support-heading">Direct Channels &amp; Service Health</h2>
                </SectionKicker>

                <BentoGrid className="md:grid-cols-12 shadow-[var(--shadow-glass)]">
                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-7">
                        <div className="space-y-3">
                            <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                01 // DIRECT SUPPORT
                            </span>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                Write straight to the studio
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                Support messages go directly to {company.founder.name} in the{" "}
                                {company.location.display}. Email from your own client or send a note through
                                the studio correspondence form for App Store assistance, sync troubleshooting,
                                licensing questions, or bug reports.
                            </p>
                            <p className="pt-1 font-mono text-sm text-ink">
                                <a
                                    href={`mailto:${company.contactEmail}`}
                                    className="inline-flex items-center gap-2 underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                                >
                                    <MailIcon className="h-4 w-4 text-accent" />
                                    {company.contactEmail}
                                </a>
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Button asChild variant="primary" size="md">
                                <a href={`mailto:${company.contactEmail}`}>
                                    <MailIcon className="h-4 w-4" />
                                    Email Support
                                </a>
                            </Button>
                            <Button asChild variant="secondary" size="md">
                                <Link href="/contact">
                                    Open Contact Form
                                    <ArrowRightIcon className="h-4 w-4" />
                                </Link>
                            </Button>
                        </div>
                    </BentoCell>

                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8 md:col-span-5">
                        <div className="space-y-3">
                            <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                02 // LIVE SERVICE HEALTH
                            </span>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                Status &amp; Availability
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                Check live uptime for{" "}
                                <span className="font-mono text-xs text-ink">mfmillersupplyco.com</span>,
                                contact delivery, and optional studio relay or cloud services. Because our
                                apps are local-first, local Homeberry workspaces, cached Dispersion courses,
                                and self-hosted Sentinel instances continue working offline.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-2">
                            <Button asChild variant="secondary" size="md">
                                <a href={statusUrl} target="_blank" rel="noopener noreferrer">
                                    Check Live Status
                                    <ArrowUpRightIcon className="h-4 w-4" />
                                </a>
                            </Button>
                            <span className="font-mono text-xs text-ink-muted">
                                status.mfmillersupplyco.com
                            </span>
                        </div>
                    </BentoCell>
                </BentoGrid>
            </section>

            <section aria-labelledby="product-support-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="product-support-heading">Support by Product</h2>
                </SectionKicker>

                <BentoGrid className="md:grid-cols-2 shadow-[var(--shadow-glass)]">
                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    PRODUCT 01 // FAMILY WORKSPACE
                                </span>
                                <Badge tone="accent">iPhone · iPad · Mac</Badge>
                            </div>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                {homeberry?.frontmatter.name ?? "Homeberry"}
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                {homeberry?.frontmatter.tagline ?? "A private workspace for family life."}{" "}
                                Reach out for App Store or TestFlight questions, end-to-end encrypted iCloud
                                Sync, Family Upgrade &amp; Apple Family Sharing, encrypted{" "}
                                <span className="font-mono text-xs text-ink">.prismbackup</span> archives,
                                self-hosted Homeberry Hub setup, or optional Cloud Hub billing and vault help.
                            </p>

                            {homeberryIssueRepos.length > 0 && (
                                <div className="space-y-1.5 pt-2">
                                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                        Open-Source Component Issues
                                    </p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs">
                                        {homeberryIssueRepos.map((repo) => (
                                            <a
                                                key={repo.url}
                                                href={toIssuesUrl(repo.url)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-accent hover:underline"
                                            >
                                                {repoShortName(repo.url)}
                                                <ArrowUpRightIcon className="h-3.5 w-3.5" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-xs">
                            <Link
                                href="/contact?topic=homeberry"
                                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                            >
                                Homeberry Support Form →
                            </Link>
                            <Link
                                href="/products/homeberry"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Product Dossier
                            </Link>
                            <a
                                href="https://homeberry.app/how-it-works"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                How It Works ↗
                            </a>
                            <a
                                href="https://homeberry.app/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Privacy ↗
                            </a>
                        </div>
                    </BentoCell>

                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    PRODUCT 02 // GOLF COMPANION
                                </span>
                                <Badge tone="neutral">iPhone · iPad · Watch</Badge>
                            </div>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                {dispersion?.frontmatter.name ?? "Dispersion"}
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                {dispersion?.frontmatter.tagline ??
                                    "An intelligent golf companion for every round."}{" "}
                                Contact us for App Store or beta support, on-course GPS yardages, Apple Watch
                                round sync, shot-dispersion calibration, offline course bundle behavior, or
                                course mapping corrections.
                            </p>

                            {dispersionIssueRepos.length > 0 && (
                                <div className="space-y-1.5 pt-2">
                                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                        Open-Source Library &amp; Spec Issues
                                    </p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs">
                                        {dispersionIssueRepos.map((repo) => (
                                            <a
                                                key={repo.url}
                                                href={toIssuesUrl(repo.url)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-accent hover:underline"
                                            >
                                                {repoShortName(repo.url)}
                                                <ArrowUpRightIcon className="h-3.5 w-3.5" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-xs">
                            <Link
                                href="/contact?topic=dispersion"
                                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                            >
                                Dispersion Support Form →
                            </Link>
                            <Link
                                href="/products/dispersion"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Product Dossier
                            </Link>
                            <a
                                href="https://dispersion.mfmillersupplyco.com/privacy"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Privacy ↗
                            </a>
                        </div>
                    </BentoCell>

                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    PRODUCT 03 // HOUSEHOLD INFRASTRUCTURE
                                </span>
                                <Badge tone="copper">Apache-2.0 · Self-Hosted</Badge>
                            </div>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                {sentinel?.frontmatter.name ?? "Sentinel"}
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                {sentinel?.frontmatter.tagline ?? "Your home. Your infrastructure."} Use the
                                public GitHub issue trackers below for bug reports, Docker or single-binary
                                deployment questions,{" "}
                                <span className="font-mono text-xs text-ink">.stwin</span> digital twin
                                authoring in Sentinel Studio, SentinelCapture iOS, or PoE Weather Station
                                builds. Report security issues privately by email.
                            </p>

                            {sentinelIssueRepos.length > 0 && (
                                <div className="space-y-1.5 pt-2">
                                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                        GitHub Issue Trackers
                                    </p>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs">
                                        {sentinelIssueRepos.map((repo) => (
                                            <a
                                                key={repo.url}
                                                href={toIssuesUrl(repo.url)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-accent hover:underline"
                                            >
                                                {repoShortName(repo.url)}
                                                <ArrowUpRightIcon className="h-3.5 w-3.5" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-xs">
                            <Link
                                href="/products/sentinel"
                                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                            >
                                Product Dossier →
                            </Link>
                            {sentinel?.frontmatter.documentationUrl && (
                                <a
                                    href={sentinel.frontmatter.documentationUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-ink-muted underline underline-offset-4 hover:text-ink"
                                >
                                    Alder Ridge Demo Guide ↗
                                </a>
                            )}
                            <Link
                                href="/contact?topic=open-works"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Direct Note
                            </Link>
                        </div>
                    </BentoCell>

                    <BentoCell className="flex flex-col justify-between gap-6 p-6 sm:p-8">
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    OPEN WORKS // {openWorks.length} PUBLIC REPOSITORIES
                                </span>
                                <Badge tone="outline">MIT · Apache-2.0</Badge>
                            </div>
                            <h3 className="font-editorial text-2xl font-semibold tracking-[-0.02em] text-ink">
                                Open-Source Libraries &amp; Tools
                            </h3>
                            <p className="text-sm leading-relaxed text-ink-secondary">
                                All published studio libraries, protocols, and developer tools—including{" "}
                                <span className="font-mono text-xs text-ink">faro</span>,{" "}
                                <span className="font-mono text-xs text-ink">prism</span>, and the open-source
                                Homeberry, Dispersion, and Sentinel packages—accept bug reports and pull
                                requests on their public GitHub repositories.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-4 font-mono text-xs">
                            <Link
                                href="/open-works"
                                className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                            >
                                Browse Open Works →
                            </Link>
                            <a
                                href={studioGithubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                GitHub Organization ↗
                            </a>
                            <Link
                                href="/contact?topic=open-works"
                                className="text-ink-muted underline underline-offset-4 hover:text-ink"
                            >
                                Licensing &amp; Integration
                            </Link>
                        </div>
                    </BentoCell>
                </BentoGrid>
            </section>

            <section aria-labelledby="cadence-privacy-heading" className="space-y-4">
                <SectionKicker>
                    <h2 id="cadence-privacy-heading">Response Cadence &amp; Privacy</h2>
                </SectionKicker>

                <BentoGrid className="md:grid-cols-3 shadow-[var(--shadow-glass)]">
                    <BentoCell className="space-y-2.5 p-6">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            01 // RESPONSE CADENCE
                        </span>
                        <h3 className="font-editorial text-lg font-semibold tracking-[-0.02em] text-ink">
                            1–2 Business Days
                        </h3>
                        <p className="text-sm leading-relaxed text-ink-secondary">
                            M.F. Miller Supply Co. is founder-operated in Pennsylvania (Eastern Time). We
                            typically respond within 1–2 business days, prioritizing security disclosures,
                            data-integrity bugs, and App Store purchase issues first.
                        </p>
                    </BentoCell>

                    <BentoCell className="space-y-2.5 p-6">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            02 // HELPFUL DETAILS
                        </span>
                        <h3 className="font-editorial text-lg font-semibold tracking-[-0.02em] text-ink">
                            What to Include
                        </h3>
                        <p className="text-sm leading-relaxed text-ink-secondary">
                            Share the product name, app version or build number, device model and OS version
                            (iOS, iPadOS, macOS, watchOS, or Linux), and steps to reproduce. Please omit
                            private household notes or sensitive personal records.
                        </p>
                    </BentoCell>

                    <BentoCell className="space-y-2.5 p-6">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                            03 // PRIVACY PLEDGE
                        </span>
                        <h3 className="font-editorial text-lg font-semibold tracking-[-0.02em] text-ink">
                            Zero Telemetry, Zero Key Requests
                        </h3>
                        <p className="text-sm leading-relaxed text-ink-secondary">
                            We do not collect background analytics or behavioral crash telemetry, so we only
                            see what you send us. We will never ask for your passwords, Apple Account
                            credentials, Homeberry private recovery or sync keys, or tracking telemetry.
                        </p>
                    </BentoCell>
                </BentoGrid>
            </section>

            <section
                id="security"
                aria-labelledby="security-reporting-heading"
                className="space-y-4 scroll-mt-24"
            >
                <SectionKicker>
                    <h2 id="security-reporting-heading">Security Disclosure</h2>
                </SectionKicker>

                <StatusNotice
                    tone="warning"
                    title="Report security vulnerabilities privately"
                    action={
                        <Button asChild variant="secondary" size="sm">
                            <a href="/.well-known/security.txt">
                                security.txt
                                <ArrowUpRightIcon className="h-3.5 w-3.5" />
                            </a>
                        </Button>
                    }
                >
                    Please do not open public GitHub issues for suspected security vulnerabilities. Email{" "}
                    <a
                        href={`mailto:${company.contactEmail}?subject=Security%20Vulnerability%20Report`}
                        className="font-mono text-xs text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                    >
                        {company.contactEmail}
                    </a>{" "}
                    with the affected product or repository, reproduction details, and impact.
                    Machine-readable disclosure metadata follows RFC 9116 at{" "}
                    <a
                        href="/.well-known/security.txt"
                        className="font-mono text-xs text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                    >
                        /.well-known/security.txt
                    </a>
                    .
                </StatusNotice>

                <div className="glass-panel rounded-2xl p-6 space-y-3 text-sm text-ink-secondary">
                    <p>
                        {company.legalDisplayName} · {company.location.display}. For account-free privacy
                        practices, message deletion requests, or website terms, see our published legal
                        documents below.
                    </p>
                    <div className="flex flex-wrap gap-5 pt-1 font-mono text-xs">
                        <Link
                            href="/privacy"
                            className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                        >
                            Privacy Policy →
                        </Link>
                        <Link
                            href="/terms"
                            className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                        >
                            Terms of Service →
                        </Link>
                        <a
                            href="/.well-known/security.txt"
                            className="text-ink-muted underline underline-offset-4 hover:text-ink"
                        >
                            /.well-known/security.txt
                        </a>
                        <a
                            href={statusUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-ink-muted underline underline-offset-4 hover:text-ink"
                        >
                            Service Status ↗
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
