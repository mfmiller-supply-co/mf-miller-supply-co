"use client";

import {
    ARTICLE_REACTIONS,
    type ArticleFrontmatter,
    type ArticleReactionCounts,
    type ArticleReactionsBatchApiResponse,
    type SearchDocument,
} from "@studio/contracts";
import { searchDocuments } from "@studio/search";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { Bookmark, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/primitives";
import { usePreferencesStore } from "@/stores/preferences-store";

export interface ArticleSummaryItem {
    frontmatter: ArticleFrontmatter;
    readingTimeMinutes: number;
    formattedDate: string;
}

export function FieldNotesBrowser({ articles }: { articles: ArticleSummaryItem[] }) {
    const [rawQuery, setRawQuery] = useState("");
    const [debouncedQuery] = useDebouncedValue(rawQuery, { wait: 100 });
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [onlyBookmarked, setOnlyBookmarked] = useState(false);
    const [reactionsBySlug, setReactionsBySlug] = useState<Record<string, ArticleReactionCounts>>({});

    const bookmarkedSlugs = usePreferencesStore((s) => s.bookmarkedArticleSlugs);

    const slugsParam = useMemo(() => articles.map((a) => a.frontmatter.slug).join(","), [articles]);

    useEffect(() => {
        if (!slugsParam || typeof fetch !== "function") {
            return;
        }
        const controller = new AbortController();
        void fetch(`/api/reactions?slugs=${encodeURIComponent(slugsParam)}`, {
            headers: { Accept: "application/json" },
            signal: controller.signal,
        })
            .then((res) => (res.ok ? (res.json() as Promise<ArticleReactionsBatchApiResponse>) : null))
            .then((payload) => {
                if (payload?.ok && payload.bySlug) {
                    setReactionsBySlug(payload.bySlug);
                }
            })
            .catch(() => {
                // Non-critical enhancement; ignore network or abort failures
            });

        return () => controller.abort();
    }, [slugsParam]);

    const categories = useMemo(
        () => ["all", ...Array.from(new Set(articles.map((a) => a.frontmatter.category))).sort()],
        [articles],
    );

    const searchDocs = useMemo<SearchDocument[]>(
        () =>
            articles.map((item) => ({
                id: item.frontmatter.slug,
                kind: "article",
                title: item.frontmatter.title,
                subtitle: item.frontmatter.subtitle,
                summary: item.frontmatter.summary,
                href: `/field-notes/${item.frontmatter.slug}`,
                keywords: [item.frontmatter.category, ...item.frontmatter.tags],
                category: item.frontmatter.category,
                date: item.frontmatter.publishedAt,
            })),
        [articles],
    );

    const filteredArticles = useMemo(() => {
        const matchedIds =
            debouncedQuery.trim().length > 0
                ? new Set(
                      searchDocuments(searchDocs, debouncedQuery, { limit: 100 }).map((r) => r.document.id),
                  )
                : null;

        return articles.filter((item) => {
            if (selectedCategory !== "all" && item.frontmatter.category !== selectedCategory) {
                return false;
            }
            if (onlyBookmarked && !bookmarkedSlugs.includes(item.frontmatter.slug)) {
                return false;
            }
            if (matchedIds && !matchedIds.has(item.frontmatter.slug)) {
                return false;
            }
            return true;
        });
    }, [articles, searchDocs, debouncedQuery, selectedCategory, onlyBookmarked, bookmarkedSlugs]);

    return (
        <div className="space-y-8">
            <div className="flex flex-col gap-3 border-b border-border pb-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                    <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        inputMode="search"
                        value={rawQuery}
                        onChange={(e) => setRawQuery(e.target.value)}
                        placeholder="Filter Field Notes…"
                        aria-label="Search Field Notes"
                        data-testid="field-notes-search"
                        className="h-11 w-full rounded-xl border border-border-strong bg-surface/80 pl-9 pr-3 text-base text-ink placeholder:text-ink-muted transition-colors focus:border-accent focus:outline-none sm:h-9 sm:text-sm"
                    />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            aria-pressed={selectedCategory === cat}
                            className={`inline-flex min-h-[40px] items-center rounded-lg border px-3 font-mono text-[0.72rem] uppercase tracking-wider transition-all cursor-pointer sm:min-h-0 sm:px-2.5 sm:py-1.5 sm:text-[0.7rem] ${
                                selectedCategory === cat
                                    ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                    : "border-border-strong bg-surface/70 text-ink-muted hover:border-accent-border hover:text-ink"
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                    <button
                        type="button"
                        onClick={() => setOnlyBookmarked((v) => !v)}
                        aria-pressed={onlyBookmarked}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 font-mono text-[0.72rem] uppercase tracking-wider transition-all cursor-pointer sm:min-h-0 sm:px-3 sm:py-1.5 sm:text-[0.7rem] ${
                            onlyBookmarked
                                ? "border-copper-border bg-copper-soft text-copper"
                                : "border-border-strong bg-surface/70 text-ink-muted hover:text-ink"
                        }`}
                    >
                        <Bookmark className="h-3 w-3" aria-hidden="true" />
                        Saved ({bookmarkedSlugs.length})
                    </button>
                </div>
            </div>

            {filteredArticles.length === 0 ? (
                <div className="rounded-[var(--radius-md)] border border-border bg-surface p-8 text-center text-sm text-ink-muted">
                    No published Field Notes match your current filter.
                </div>
            ) : (
                <div className="divide-y divide-border border-y border-border">
                    {filteredArticles.map(({ frontmatter, readingTimeMinutes, formattedDate }) => {
                        const isSaved = bookmarkedSlugs.includes(frontmatter.slug);
                        const counts = reactionsBySlug[frontmatter.slug];
                        const activeReactions = counts
                            ? ARTICLE_REACTIONS.filter((item) => (counts[item.key] ?? 0) > 0)
                            : [];
                        return (
                            <article key={frontmatter.slug} className="py-7">
                                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                                    <time dateTime={frontmatter.publishedAt}>{formattedDate}</time>
                                    {frontmatter.updatedAt ? (
                                        <>
                                            <span>·</span>
                                            <span className="text-copper">Edited</span>
                                        </>
                                    ) : null}
                                    <span>·</span>
                                    <span>{readingTimeMinutes} min read</span>
                                    <Badge tone="neutral">{frontmatter.category}</Badge>
                                    {isSaved ? <Badge tone="copper">Saved</Badge> : null}
                                </div>
                                <h2 className="mt-2.5 font-editorial text-2xl font-medium tracking-tight text-ink">
                                    <Link
                                        href={`/field-notes/${frontmatter.slug}`}
                                        className="hover:text-accent hover:underline underline-offset-4"
                                    >
                                        {frontmatter.title}
                                    </Link>
                                </h2>
                                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
                                    {frontmatter.summary}
                                </p>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        {frontmatter.tags.map((tag) => (
                                            <span
                                                key={tag}
                                                className="font-mono text-[0.7rem] text-ink-muted"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                    {activeReactions.length > 0 && counts ? (
                                        <Link
                                            href={`/field-notes/${frontmatter.slug}#reactions`}
                                            aria-label={`Reactions for ${frontmatter.title}`}
                                            data-testid={`listing-reactions-${frontmatter.slug}`}
                                            className="inline-flex flex-wrap items-center gap-1.5"
                                        >
                                            {activeReactions.map((item) => (
                                                <span
                                                    key={item.key}
                                                    title={item.label}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2 py-0.5 font-mono text-[0.7rem] text-ink-secondary tabular-nums transition-colors hover:border-border-strong hover:text-ink"
                                                >
                                                    <span aria-hidden="true" className="text-xs leading-none">
                                                        {item.emoji}
                                                    </span>
                                                    <span>{counts[item.key]}</span>
                                                </span>
                                            ))}
                                        </Link>
                                    ) : null}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
