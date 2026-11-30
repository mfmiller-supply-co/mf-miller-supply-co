import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Button } from "@/components/ui/primitives";
import { LocalFirstSyncLab } from "@/features/lab/LocalFirstSyncLab";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Interactive Lab",
    description:
        "Interactive Rust and WebAssembly computational demonstrations exploring the mathematics and systems ideas behind M.F. Miller Supply Co. products.",
};

export default function LabPage() {
    const { experiments } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-12">
            <header className="max-w-3xl border-b border-border pb-8">
                <p className="section-kicker">Interactive Lab</p>
                <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink">
                    Inspect the ideas directly, in your browser.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    Computational models compiled from Rust to WebAssembly and executed locally inside a Web
                    Worker. No server round-trips, no black boxes—adjust the parameters and observe the real
                    geometry and numerical integrals.
                </p>
            </header>

            <div className="space-y-10">
                {experiments.map((doc) => {
                    const e = doc.frontmatter;
                    return (
                        <section key={e.slug} className="space-y-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-2xl space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Badge tone="accent">{e.runtime}</Badge>
                                        <span className="font-mono text-xs text-ink-muted">
                                            Crates: {e.sourceCrates.join(", ")}
                                        </span>
                                    </div>
                                    <h2 className="font-editorial text-3xl font-medium text-ink">
                                        <Link
                                            href={`/lab/${e.slug}`}
                                            className="hover:text-accent hover:underline underline-offset-4"
                                        >
                                            {e.title}
                                        </Link>
                                    </h2>
                                    <p className="text-sm text-ink-secondary">{e.subtitle}</p>
                                </div>
                                <Button asChild variant="primary" size="md">
                                    <Link href={`/lab/${e.slug}`}>
                                        Open dedicated workbench
                                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                    </Link>
                                </Button>
                            </div>

                            {e.demoKey === "shot-dispersion-explorer" ? (
                                <ShotDispersionExplorer compact />
                            ) : e.demoKey === "local-first-sync" ? (
                                <LocalFirstSyncLab compact />
                            ) : null}
                        </section>
                    );
                })}
            </div>
        </div>
    );
}
