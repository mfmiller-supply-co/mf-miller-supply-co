"use client";

import type { ThemePreference } from "@studio/commands";
import type { CompanyInfo } from "@studio/contracts";
import { StudioMark } from "@studio/ui";
import { Keyboard } from "lucide-react";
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
        <footer className="mt-20 border-t border-border bg-surface/65">
            <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="md:col-span-5 space-y-3">
                        <div className="flex items-center gap-2.5">
                            <StudioMark size={24} className="text-accent" />
                            <span className="font-editorial text-lg font-medium text-ink">
                                {company.name}
                            </span>
                        </div>
                        <p className="max-w-sm text-sm text-ink-secondary">{company.positioning}</p>
                        <p className="font-mono text-xs text-ink-muted">
                            {company.location.display} · {company.secondaryPositioning}
                        </p>
                        <p className="text-xs text-ink-muted">
                            Zero third-party analytics, zero ad trackers, zero accounts required. Preferences
                            are stored only in your browser.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
                        <div>
                            <h2 className="section-kicker mb-3">Studio</h2>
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
                                        Interactive Lab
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
                            <h2 className="section-kicker mb-3">Company &amp; Feeds</h2>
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
                                        RSS Feed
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
                            <h2 className="section-kicker">Reading Preferences</h2>
                            <div className="space-y-2">
                                <div
                                    className="flex flex-wrap gap-1"
                                    role="group"
                                    aria-label="Appearance theme"
                                >
                                    {(["light", "dark", "system"] as const).map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setThemeOption(option)}
                                            aria-pressed={theme === option}
                                            className={`rounded-[var(--radius-xs)] border px-2 py-1 font-mono text-[0.7rem] capitalize transition-colors cursor-pointer ${
                                                theme === option
                                                    ? "border-accent bg-accent-soft text-accent"
                                                    : "border-border bg-bg text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap gap-1" role="group" aria-label="Text size">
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
                                            className={`rounded-[var(--radius-xs)] border px-2 py-1 font-mono text-[0.7rem] transition-colors cursor-pointer ${
                                                fontScale === value
                                                    ? "border-accent bg-accent-soft text-accent"
                                                    : "border-border bg-bg text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap gap-1" role="group" aria-label="Reading width">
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
                                            className={`rounded-[var(--radius-xs)] border px-2 py-1 font-mono text-[0.7rem] transition-colors cursor-pointer ${
                                                readingWidth === value
                                                    ? "border-accent bg-accent-soft text-accent"
                                                    : "border-border bg-bg text-ink-muted hover:text-ink"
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
                                    className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-ink cursor-pointer"
                                >
                                    <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
                                    Keyboard shortcuts
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col gap-2 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; {company.establishedYear} {company.legalDisplayName} All rights reserved.
                    </p>
                    <p className="font-mono">Static HTML · Self-hosted fonts · Rust/WASM Lab</p>
                </div>
            </div>
        </footer>
    );
}
