import type { ReactNode } from "react";

export function StudioPageHeader({
    sector,
    title,
    description,
    metaLabel,
    metaValue,
}: {
    sector: string;
    title: string;
    description: ReactNode;
    metaLabel?: string;
    metaValue?: string;
}) {
    return (
        <header className="counter-brackets counter-scanlines relative overflow-hidden rounded-xl border border-border bg-surface/85 p-6 shadow-[var(--shadow-subtle)] sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-3">
                    <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-copper">
                        <span
                            aria-hidden="true"
                            className="alley-led h-1.5 w-1.5 shrink-0 rounded-full bg-copper"
                        />
                        <span>{sector}</span>
                    </div>
                    <h1 className="font-editorial text-3xl font-semibold tracking-[-0.032em] text-ink sm:text-5xl leading-[1.04]">
                        {title}
                    </h1>
                    <p className="text-base leading-relaxed text-ink-secondary">{description}</p>
                </div>

                <div className="shrink-0 border-t border-border/80 pt-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 lg:text-right">
                    <div className="text-copper">{metaLabel ?? "SECTOR PA-LV"}</div>
                    <div className="mt-1 text-ink-secondary">{metaValue ?? "40.6084° N · 75.4902° W"}</div>
                    <div className="mt-1 text-[0.62rem] text-ink-muted">LOCAL-FIRST · ZERO TRACKERS</div>
                </div>
            </div>
        </header>
    );
}
