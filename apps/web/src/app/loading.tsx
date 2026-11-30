import { SkeletonBlock, StudioSpinner } from "@/components/ui/loaders";

export default function Loading() {
    return (
        <div
            aria-label="Loading page"
            className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-8"
        >
            <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-md border border-border bg-surface-subtle/80 px-3 py-1.5 font-mono text-xs text-ink-muted">
                    <StudioSpinner size={13} />
                    <span>LOADING STUDIO VIEW…</span>
                </div>
                <SkeletonBlock className="h-11 w-full max-w-xl" />
                <SkeletonBlock className="h-5 w-full max-w-2xl" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((idx) => (
                    <div key={idx} className="glass-panel rounded-2xl p-5 space-y-4">
                        <div className="flex items-center justify-between">
                            <SkeletonBlock className="h-7 w-7 rounded-lg" />
                            <SkeletonBlock className="h-4 w-16 rounded-full" />
                        </div>
                        <SkeletonBlock className="h-5 w-2/3" />
                        <div className="space-y-2">
                            <SkeletonBlock className="h-3.5 w-full" />
                            <SkeletonBlock className="h-3.5 w-4/5" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
