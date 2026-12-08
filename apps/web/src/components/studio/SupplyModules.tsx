import type { OpenWorkFrontmatter } from "@studio/contracts";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/**
 * Tactile anodized EPROM / expansion chip hardware module representing an Open Works repository.
 * Features left-edge keying notch, laser-etched serial number, language silk-screen, and gold contact pins.
 */
export function OpenWorkChipCard({ work, index }: { work: OpenWorkFrontmatter; index: number }) {
    const serial = `OW-${String(index + 1).padStart(2, "0")}`;
    const accent = index % 2 === 0 ? "#74a988" : "#cf9754";

    return (
        <article className="heritage-cell group flex flex-col justify-between p-5 transition-colors duration-200 hover:bg-surface-subtle/40 sm:p-6">
            {/* Tactile EPROM Silicon Module Visual */}
            <div className="mb-5">
                <div className="relative overflow-hidden rounded-lg border border-[#282e2a] bg-[#0a0d0b] px-4 py-3.5 text-[#ede9df] shadow-[inset_0_1px_0_rgba(237,233,223,0.08),0_4px_14px_rgba(0,0,0,0.16)]">
                    {/* Left half-circle IC alignment notch */}
                    <span
                        aria-hidden="true"
                        className="absolute left-0 top-1/2 h-4 w-2 -translate-y-1/2 rounded-r-full border-y border-r border-[#282e2a] bg-surface"
                    />
                    <div className="flex items-center justify-between gap-2 pl-2">
                        <span className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-[#cf9754]">
                            {`${serial} // ${work.kind}`}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[0.65rem] uppercase tracking-wider text-[#b6b9b0]">
                            <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: accent }}
                            />
                            {work.license}
                        </span>
                    </div>

                    <div className="mt-2 flex flex-col gap-1 pl-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                        <Link
                            href={`/open-works/${work.slug}`}
                            className="break-words font-mono text-base font-semibold text-[#ede9df] transition-colors hover:text-[#74a988]"
                        >
                            {work.name}
                        </Link>
                        <span className="font-mono text-[0.65rem] uppercase tracking-wider text-[#8d9189] sm:shrink-0">
                            {work.languages.join(" · ")}
                        </span>
                    </div>

                    {/* Gold edge-connector pins */}
                    <div
                        aria-hidden="true"
                        className="mt-3.5 flex items-center justify-between gap-1 border-t border-white/10 pt-2 pl-2"
                    >
                        {Array.from({ length: 14 }).map((_, pinIdx) => (
                            <span
                                key={pinIdx}
                                className="h-1.5 flex-1 rounded-[1px] bg-[#cf9754]/40 transition-colors duration-200 group-hover:bg-[#cf9754]/75"
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Specification Summary */}
            <p className="text-sm leading-relaxed text-ink-secondary">{work.summary}</p>

            {/* Footer Actions */}
            <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/80 pt-3.5 font-mono text-xs">
                <Link
                    href={`/open-works/${work.slug}`}
                    className="inline-flex min-h-[40px] items-center text-ink transition-colors hover:text-accent sm:min-h-0"
                >
                    Spec sheet →
                </Link>
                <a
                    href={work.repositoryUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1 text-accent hover:underline sm:min-h-0"
                >
                    GitHub
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
            </div>
        </article>
    );
}
