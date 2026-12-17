"use client";

import {
    ARTICLE_REACTIONS,
    type ArticleReactionCounts,
    type ArticleReactionKey,
    type ArticleReactionsApiResponse,
} from "@studio/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

const EMPTY_COUNTS: ArticleReactionCounts = {
    helpful: 0,
    insightful: 0,
    craft: 0,
    fire: 0,
};

interface ReactionSnapshot {
    counts: ArticleReactionCounts;
    viewerReactions: ArticleReactionKey[];
    storageConfigured: boolean;
}

const DEFAULT_SNAPSHOT: ReactionSnapshot = {
    counts: { ...EMPTY_COUNTS },
    viewerReactions: [],
    storageConfigured: true,
};

async function fetchReactions(slug: string): Promise<ReactionSnapshot> {
    const res = await fetch(`/api/reactions?slug=${encodeURIComponent(slug)}`, {
        headers: { Accept: "application/json" },
    });
    if (!res.ok) {
        return { ...DEFAULT_SNAPSHOT, storageConfigured: false };
    }
    const data = (await res.json()) as ArticleReactionsApiResponse;
    if (!data.ok) {
        return { ...DEFAULT_SNAPSHOT, storageConfigured: false };
    }
    return {
        counts: { ...EMPTY_COUNTS, ...data.counts },
        viewerReactions: Array.isArray(data.viewerReactions) ? data.viewerReactions : [],
        storageConfigured: data.storageConfigured !== false,
    };
}

export function ArticleReactions({ slug }: { slug: string }) {
    const queryClient = useQueryClient();
    const queryKey = ["article-reactions", slug] as const;
    const [statusNote, setStatusNote] = useState<string | null>(null);

    const { data, isLoading } = useQuery({
        queryKey,
        queryFn: () => fetchReactions(slug),
        staleTime: 30_000,
        retry: false,
    });

    const snapshot = data ?? DEFAULT_SNAPSHOT;

    const mutation = useMutation({
        mutationFn: async ({
            reaction,
            action,
        }: {
            reaction: ArticleReactionKey;
            action: "add" | "remove";
        }) => {
            const res = await fetch("/api/reactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug, reaction, action }),
            });
            const payload = (await res.json().catch(() => null)) as ArticleReactionsApiResponse | null;
            if (!res.ok || !payload?.ok) {
                throw new Error(payload?.message || "Could not save reaction right now.");
            }
            return {
                counts: { ...EMPTY_COUNTS, ...payload.counts },
                viewerReactions: Array.isArray(payload.viewerReactions) ? payload.viewerReactions : [],
                storageConfigured: payload.storageConfigured !== false,
            } satisfies ReactionSnapshot;
        },
        onMutate: async ({ reaction, action }) => {
            setStatusNote(null);
            await queryClient.cancelQueries({ queryKey });
            const previous = queryClient.getQueryData<ReactionSnapshot>(queryKey) ?? snapshot;

            const alreadyActive = previous.viewerReactions.includes(reaction);
            const nextViewer =
                action === "add"
                    ? alreadyActive
                        ? previous.viewerReactions
                        : [...previous.viewerReactions, reaction]
                    : previous.viewerReactions.filter((item) => item !== reaction);

            const delta = action === "add" ? (alreadyActive ? 0 : 1) : alreadyActive ? -1 : 0;

            const optimistic: ReactionSnapshot = {
                counts: {
                    ...previous.counts,
                    [reaction]: Math.max(0, (previous.counts[reaction] ?? 0) + delta),
                },
                viewerReactions: nextViewer,
                storageConfigured: previous.storageConfigured,
            };

            queryClient.setQueryData(queryKey, optimistic);
            return { previous };
        },
        onError: (err, _variables, context) => {
            if (context?.previous) {
                queryClient.setQueryData(queryKey, context.previous);
            }
            setStatusNote(err instanceof Error ? err.message : "Could not save reaction right now.");
        },
        onSuccess: (next) => {
            queryClient.setQueryData(queryKey, next);
        },
    });

    const totalReactions = Object.values(snapshot.counts).reduce((sum, count) => sum + count, 0);

    const handleToggle = (reaction: ArticleReactionKey) => {
        const isActive = snapshot.viewerReactions.includes(reaction);
        mutation.mutate({
            reaction,
            action: isActive ? "remove" : "add",
        });
    };

    return (
        <section
            id="reactions"
            aria-label="Article reactions"
            data-testid="article-reactions"
            data-no-print="true"
            className="mt-12 scroll-mt-24 border-t border-border pt-8"
        >
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="section-kicker">Field Note Reactions</h2>
                    <span className="font-mono text-[0.7rem] text-ink-muted tabular-nums">
                        {totalReactions > 0
                            ? `${totalReactions} ${totalReactions === 1 ? "reaction" : "reactions"}`
                            : "No account or cookies required"}
                    </span>
                </div>

                <div
                    className="mt-4 flex flex-wrap gap-2.5"
                    role="group"
                    aria-label="React to this Field Note"
                >
                    {ARTICLE_REACTIONS.map((item) => {
                        const isActive = snapshot.viewerReactions.includes(item.key);
                        const count = snapshot.counts[item.key] ?? 0;

                        return (
                            <button
                                key={item.key}
                                type="button"
                                aria-pressed={isActive}
                                aria-label={`${item.label} (${count})`}
                                data-testid={`reaction-btn-${item.key}`}
                                disabled={isLoading && !data}
                                onClick={() => handleToggle(item.key)}
                                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-all duration-150 ease-[var(--ease-standard)] active:scale-[0.97] cursor-pointer sm:min-h-[40px] ${
                                    isActive
                                        ? "border-accent-border bg-accent-soft text-ink"
                                        : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                <span aria-hidden="true" className="text-base leading-none">
                                    {item.emoji}
                                </span>
                                <span className="font-medium">{item.label}</span>
                                <span
                                    data-testid={`reaction-count-${item.key}`}
                                    className={`font-mono text-xs tabular-nums ${
                                        isActive ? "text-accent" : "text-ink-muted"
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {statusNote ? (
                    <p
                        role="status"
                        data-testid="reaction-status-note"
                        className="mt-3 font-mono text-xs text-copper"
                    >
                        {statusNote}
                    </p>
                ) : null}
            </div>
        </section>
    );
}
