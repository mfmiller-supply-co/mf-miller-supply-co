"use client";

import { Bookmark, BookmarkCheck, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/primitives";
import { ArticleShareMenu } from "@/features/field-notes/ArticleShareMenu";
import { useStudioCommands } from "@/providers/AppProviders";
import { usePreferencesStore } from "@/stores/preferences-store";

export interface ArticleActionsBarProps {
    slug: string;
    title: string;
    summary: string;
}

export function ArticleActionsBar({ slug, title, summary }: ArticleActionsBarProps) {
    const { executeCommand, setActiveArticleSlug } = useStudioCommands();
    const isBookmarked = usePreferencesStore((s) => s.bookmarkedArticleSlugs.includes(slug));
    const [copyingMd, setCopyingMd] = useState(false);

    useEffect(() => {
        setActiveArticleSlug(slug);
        return () => setActiveArticleSlug(undefined);
    }, [slug, setActiveArticleSlug]);

    const handleQuickCopyMarkdown = async () => {
        if (copyingMd) {
            return;
        }
        setCopyingMd(true);
        try {
            await executeCommand("article.copy-markdown");
        } finally {
            setCopyingMd(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-2" data-no-print="true">
            <Button
                type="button"
                variant={isBookmarked ? "primary" : "secondary"}
                size="sm"
                onClick={() => {
                    void executeCommand("article.bookmark");
                }}
                data-testid="bookmark-article-btn"
            >
                {isBookmarked ? (
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isBookmarked ? "Saved Locally" : "Save Locally"}
            </Button>

            <ArticleShareMenu
                slug={slug}
                title={title}
                summary={summary}
                align="left"
                placement="bottom"
                variant="button"
                testIdPrefix="article-header-share"
            />

            <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={copyingMd}
                onClick={() => {
                    void handleQuickCopyMarkdown();
                }}
                data-testid="copy-article-markdown-btn"
            >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                {copyingMd ? "Copying…" : "Copy Markdown"}
            </Button>
        </div>
    );
}
