"use client";

import { Bookmark, BookmarkCheck, Link2 } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/primitives";
import { useStudioCommands } from "@/providers/AppProviders";
import { usePreferencesStore } from "@/stores/preferences-store";

export function ArticleActionsBar({ slug }: { slug: string }) {
    const { executeCommand, setActiveArticleSlug } = useStudioCommands();
    const isBookmarked = usePreferencesStore((s) => s.bookmarkedArticleSlugs.includes(slug));

    useEffect(() => {
        setActiveArticleSlug(slug);
        return () => setActiveArticleSlug(undefined);
    }, [slug, setActiveArticleSlug]);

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

            <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                    void executeCommand("article.copy-link");
                }}
            >
                <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                Copy Link
            </Button>
        </div>
    );
}
