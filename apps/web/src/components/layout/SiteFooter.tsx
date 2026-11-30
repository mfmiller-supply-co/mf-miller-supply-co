"use client";

import type { ThemePreference } from "@studio/commands";
import type { CompanyInfo } from "@studio/contracts";
import { StudioMark } from "@studio/ui";
import Link from "next/link";
import { useStudioCommands } from "@/providers/AppProviders";
import {
    type FontScalePreference,
    type ReadingWidthPreference,
    usePreferencesStore,
} from "@/stores/preferences-store";

export function SiteFooter({ company }: { company: CompanyInfo }) {
    const { executeCommand } = useStudioCommands();
    const theme = usePreferencesStore((s) => s.theme);
    const fontScale = usePreferencesStore((s) => s.fontScale);
    const readingWidth = usePreferencesStore((s) => s.readingWidth);
    const setFontScale = usePreferencesStore((s) => s.setFontScale);
    const setReadingWidth = usePreferencesStore((s) => s.setReadingWidth);

    const setThemeOption = (next: ThemePreference) => {
        void executeCommand("theme.set", { theme: next });
    };

    return (
        <footer className="mt-24 border-t border-border">
            <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="md:col-span-5 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <StudioMark size={20} className="text-ink" />
                            <span className="font-editorial text-lg font-medium text-ink">
                                {company.name}
                            </span>
                        </div>
                        <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
                            {company.positioning} Based in the {company.location.display}.
                        </p>
                        <p className="text-xs leading-relaxed text-ink-muted">
                            No analytics scripts, no cookies, no user accounts. Display preferences stay in
                            your browser.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
                        <div>
                            <h2 className="section-kicker mb-3">Index</h2>
                            <ul className="space-y-2 text-sm text-ink-secondary">
                                <li>
                                    <Link href="/products" className="hover:text-ink">
                                        Products
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/open-works" className="hover:text-ink">
                                        Open Works
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/lab" className="hover:text-ink">
                                        Lab
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/field-notes" className="hover:text-ink">
                                        Field Notes
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/changelog" className="hover:text-ink">
                                        Changelog
                                    </Link>
                                </li>
                            </ul>
                        </div>

                        <div>
                            <h2 className="section-kicker mb-3">Company</h2>
                            <ul className="space-y-2 text-sm text-ink-secondary">
                                <li>
                                    <Link href="/principles" className="hover:text-ink">
                                        Principles
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/about" className="hover:text-ink">
                                        About
                                    </Link>
                                </li>
                                <li>
                                    <Link href="/contact" className="hover:text-ink">
                                        Contact
                                    </Link>
                                </li>
                                <li>
                                    <a href="/feed.xml" className="hover:text-ink">
                                        RSS
                                    </a>
                                </li>
                                <li>
                                    <a href="/data/capabilities.json" className="hover:text-ink">
                                        Capabilities JSON
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={company.founder.githubUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:text-ink"
                                    >
                                        GitHub
                                    </a>
                                </li>
                                <li>
                                    <a
                                        href={company.founder.personalSite}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="hover:text-ink"
                                    >
                                        sandybridge.io
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div className="col-span-2 sm:col-span-1 space-y-3">
                            <h2 className="section-kicker">Display</h2>
                            <div className="space-y-2.5 text-xs">
                                <div
                                    className="flex flex-wrap gap-2 font-mono"
                                    role="group"
                                    aria-label="Appearance theme"
                                >
                                    {(["light", "dark", "system"] as const).map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setThemeOption(option)}
                                            aria-pressed={theme === option}
                                            className={`capitalize transition-colors cursor-pointer ${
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
                                    className="flex flex-wrap gap-2 font-mono"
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
                                            className={`transition-colors cursor-pointer ${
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
                                    className="flex flex-wrap gap-2 font-mono"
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
                                            className={`transition-colors cursor-pointer ${
                                                readingWidth === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        void executeCommand("shortcuts.open");
                                    }}
                                    className="block pt-1 font-mono text-ink-muted hover:text-ink cursor-pointer"
                                >
                                    Shortcuts (?)
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-12 flex flex-col gap-2 border-t border-border pt-6 font-mono text-[0.72rem] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; {company.establishedYear} {company.legalDisplayName}
                    </p>
                    <p>{company.secondaryPositioning}</p>
                </div>
            </div>
        </footer>
    );
}
