"use client";

import type { ThemePreference } from "@studio/commands";
import type { CompanyInfo } from "@studio/contracts";
import { StudioMark } from "@studio/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRightIcon, MailIcon } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";
import {
    type FontScalePreference,
    type ReadingWidthPreference,
    usePreferencesStore,
} from "@/stores/preferences-store";

export function SiteFooter({ company }: { company: CompanyInfo }) {
    const pathname = usePathname() || "/";
    const studioGithubUrl = company.links.find((l) => l.label === "GitHub")?.url ?? company.founder.githubUrl;
    const statusUrl =
        company.links.find((l) => l.label === "Status")?.url ?? "https://status.mfmillersupplyco.com";
    const { executeCommand } = useStudioCommands();
    const theme = usePreferencesStore((s) => s.theme);
    const viewMode = usePreferencesStore((s) => s.viewMode);
    const setViewMode = usePreferencesStore((s) => s.setViewMode);
    const fontScale = usePreferencesStore((s) => s.fontScale);
    const readingWidth = usePreferencesStore((s) => s.readingWidth);
    const setFontScale = usePreferencesStore((s) => s.setFontScale);
    const setReadingWidth = usePreferencesStore((s) => s.setReadingWidth);

    const setThemeOption = (next: ThemePreference) => {
        void executeCommand("theme.set", { theme: next });
    };

    return (
        <footer className="relative z-10 mt-16 border-t border-border pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:mt-24 md:pb-0">
            <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-12">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="space-y-3 md:col-span-5">
                        <Link
                            href="/"
                            onClick={(event) => {
                                if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
                                    event.preventDefault();
                                    const reduced =
                                        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
                                        document.documentElement.dataset.reducedMotion === "reduce";
                                    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                                }
                            }}
                            className="inline-flex items-center gap-2.5 text-ink transition-colors hover:text-accent"
                        >
                            <StudioMark size={20} className="text-ink" />
                            <span className="font-editorial text-lg font-medium">{company.name}</span>
                        </Link>
                        <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
                            {company.positioning} Based in the {company.location.display}.
                        </p>

                        <div
                            aria-label="Direct contact information"
                            className="max-w-sm space-y-2 border-t border-border/80 pt-3.5"
                        >
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                                <a
                                    href={`mailto:${company.contactEmail}`}
                                    data-testid="footer-contact-email"
                                    className="inline-flex min-h-[40px] items-center gap-2 font-mono text-xs text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent sm:min-h-0"
                                >
                                    <MailIcon className="h-4 w-4 text-accent" />
                                    {company.contactEmail}
                                </a>
                                <Link
                                    href="/contact"
                                    className="inline-flex min-h-[40px] items-center gap-1 font-mono text-xs text-ink-secondary transition-colors hover:text-ink sm:min-h-0"
                                >
                                    Write a note
                                    <ArrowUpRightIcon className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                            <p className="text-xs leading-relaxed text-ink-muted">
                                {company.founder.name} · {company.location.display}. No analytics scripts, no
                                cookies, no user accounts.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                        <div>
                            <h2 className="section-kicker mb-2">Index</h2>
                            <ul className="space-y-0.5 text-sm text-ink-secondary sm:space-y-1.5">
                                {[
                                    { href: "/products", label: "Products" },
                                    { href: "/open-works", label: "Open Works" },
                                    { href: "/lab", label: "Lab" },
                                    { href: "/field-notes", label: "Field Notes" },
                                    { href: "/changelog", label: "Changelog" },
                                ].map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="section-kicker mb-2">Company</h2>
                            <ul className="space-y-0.5 text-sm text-ink-secondary sm:space-y-1.5">
                                <li>
                                    <Link
                                        href="/principles"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Principles
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/about"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        About
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/now"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Now
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/colophon"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Colophon
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/contact"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Contact
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/support"
                                        data-testid="footer-support-link"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Support
                                    </Link>
                                </li>
                                <li>
                                    <Link
                                        href="/press"
                                        data-testid="footer-press-link"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Press &amp; Media Kit
                                    </Link>
                                </li>
                                <li>
                                    <a
                                        href={statusUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        data-testid="footer-status-link"
                                        className="inline-flex min-h-[40px] items-center gap-1.5 hover:text-ink sm:min-h-0"
                                    >
                                        Status
                                        <ArrowUpRightIcon className="h-3 w-3 text-ink-muted" />
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="/rss.xml"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        RSS
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="/feed.json"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        JSON Feed
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href="/data/capabilities.json"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        Capabilities JSON
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={studioGithubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        GitHub
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={company.founder.personalSite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[40px] items-center hover:text-ink sm:min-h-0"
                                    >
                                        sandybridge.io
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div className="col-span-2 space-y-2.5 sm:col-span-1">
                            <h2 className="section-kicker">Display</h2>
                            <div className="space-y-1.5 text-xs sm:space-y-2.5">
                                <div
                                    className="flex flex-wrap gap-1 font-mono sm:gap-2"
                                    role="group"
                                    aria-label="Store edition view"
                                >
                                    {(
                                        [
                                            ["studio", "Studio"],
                                            ["catalog", "1897 Catalog"],
                                        ] as const
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setViewMode(value)}
                                            aria-pressed={viewMode === value}
                                            className={`inline-flex min-h-[40px] items-center px-2 transition-colors cursor-pointer sm:min-h-0 sm:px-0 ${
                                                viewMode === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div
                                    className="flex flex-wrap gap-1 font-mono sm:gap-2"
                                    role="group"
                                    aria-label="Appearance theme"
                                >
                                    {(["light", "dark", "system"] as const).map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setThemeOption(option)}
                                            aria-pressed={theme === option}
                                            className={`inline-flex min-h-[40px] items-center px-2 capitalize transition-colors cursor-pointer sm:min-h-0 sm:px-0 ${
                                                theme === option
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>

                                <div
                                    className="flex flex-wrap gap-1 font-mono sm:gap-2"
                                    role="group"
                                    aria-label="Text size"
                                >
                                    {(
                                        [
                                            ["default", "100%"],
                                            ["comfortable", "106%"],
                                            ["large", "112%"],
                                        ] as Array<[FontScalePreference, string]>
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setFontScale(value)}
                                            aria-pressed={fontScale === value}
                                            className={`inline-flex min-h-[40px] items-center px-2 transition-colors cursor-pointer sm:min-h-0 sm:px-0 ${
                                                fontScale === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div
                                    className="flex flex-wrap gap-1 font-mono sm:gap-2"
                                    role="group"
                                    aria-label="Reading width"
                                >
                                    {(
                                        [
                                            ["standard", "Standard"],
                                            ["wide", "Wide"],
                                        ] as Array<[ReadingWidthPreference, string]>
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setReadingWidth(value)}
                                            aria-pressed={readingWidth === value}
                                            className={`inline-flex min-h-[40px] items-center px-2 transition-colors cursor-pointer sm:min-h-0 sm:px-0 ${
                                                readingWidth === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            void executeCommand("shortcuts.open");
                                        }}
                                        className="hidden items-center gap-1.5 font-mono text-ink-muted hover:text-ink cursor-pointer md:inline-flex"
                                    >
                                        <span>Shortcuts</span>
                                        <Kbd size="sm">?</Kbd>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            window.dispatchEvent(new CustomEvent("studio:replay-intro"));
                                        }}
                                        className="inline-flex min-h-[40px] items-center px-2 font-mono text-ink-muted hover:text-ink cursor-pointer sm:min-h-0 sm:px-0"
                                    >
                                        Replay Intro
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col gap-2 border-t border-border/80 pt-6 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; {company.establishedYear} {company.legalDisplayName} ·{" "}
                        {company.location.display}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <Link href="/press" className="transition-colors hover:text-ink">
                            Press
                        </Link>
                        <Link href="/support" className="transition-colors hover:text-ink">
                            Support
                        </Link>
                        <Link href="/privacy" className="transition-colors hover:text-ink">
                            Privacy
                        </Link>
                        <Link href="/terms" className="transition-colors hover:text-ink">
                            Terms
                        </Link>
                        <span>{company.secondaryPositioning}</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
