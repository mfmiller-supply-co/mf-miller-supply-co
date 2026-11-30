import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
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
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="Sector 03 // Rust & WASM Test Bench"
                title="Inspect the engines directly, in your browser."
                description="Computational models compiled from Rust to WebAssembly and executed locally inside a Web Worker. No server round-trips, no black boxes—adjust the parameters and observe the real geometry and CRDT reconciliation."
                metaLabel="ACTIVE RIGS"
                metaValue="BENCH-01 · BENCH-02 (WASM)"
            />

            <div className="space-y-12">
                {experiments.map((doc, idx) => {
                    const e = doc.frontmatter;
                    return (
                        <section key={e.slug} className="space-y-6">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="max-w-2xl space-y-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="rounded border border-copper-border bg-copper-soft px-2 py-0.5 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-copper">
                                            BENCH-0{idx + 1}
                                        </span>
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
