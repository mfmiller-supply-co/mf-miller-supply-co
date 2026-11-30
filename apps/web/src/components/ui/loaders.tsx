import { cn } from "@studio/ui";

export function StudioSpinner({
    size = 15,
    className,
    label = "Loading",
}: {
    size?: number;
    className?: string;
    label?: string;
}) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 16 16"
            fill="none"
            role="img"
            aria-label={label}
            className={cn("shrink-0 animate-spin text-accent", className)}
        >
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.75" />
            <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
    );
}

export function SkeletonBlock({ className }: { className?: string }) {
    return <div aria-hidden="true" className={cn("studio-shimmer rounded-[var(--radius-sm)]", className)} />;
}

export function IndeterminateBar({ active, className }: { active: boolean; className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                "studio-indeterminate-track transition-opacity duration-200",
                active ? "opacity-100" : "opacity-0",
                className,
            )}
        >
            {active ? <div className="studio-indeterminate-bar" /> : null}
        </div>
    );
}

export function SyncWorkbenchSkeleton() {
    return (
        <div className="space-y-5 p-4 sm:p-5" aria-label="Loading Rust/WASM synchronization engine">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2.5 rounded-md border border-accent-border bg-accent-soft px-3 py-1.5 font-mono text-xs text-accent">
                    <StudioSpinner size={13} label="Initializing Rust/WASM sync engine" />
                    <span>BOOTING RUST / WASM CRDT WORKER…</span>
                </div>
                <div className="flex gap-2">
                    <SkeletonBlock className="h-8 w-28" />
                    <SkeletonBlock className="h-8 w-24" />
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                {[0, 1].map((idx) => (
                    <div key={idx} className="rounded-xl border border-border bg-surface/80 p-4 space-y-3.5">
                        <div className="flex items-center justify-between border-b border-border pb-3">
                            <div className="flex items-center gap-2.5">
                                <SkeletonBlock className="h-7 w-7 rounded-md" />
                                <div className="space-y-1.5">
                                    <SkeletonBlock className="h-3.5 w-28" />
                                    <SkeletonBlock className="h-2.5 w-20" />
                                </div>
                            </div>
                            <SkeletonBlock className="h-6 w-20 rounded-full" />
                        </div>
                        <div className="space-y-2.5">
                            <SkeletonBlock className="h-11 w-full rounded-lg" />
                            <SkeletonBlock className="h-11 w-full rounded-lg" />
                            <SkeletonBlock className="h-11 w-5/6 rounded-lg" />
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-4">
                {[0, 1, 2, 3].map((idx) => (
                    <div key={idx} className="bg-surface px-3.5 py-3 space-y-2">
                        <SkeletonBlock className="h-2.5 w-20" />
                        <SkeletonBlock className="h-5 w-16" />
                    </div>
                ))}
            </div>
        </div>
    );
}
