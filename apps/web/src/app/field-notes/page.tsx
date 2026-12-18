import type { Metadata } from "next";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { FieldNotesBrowser } from "@/features/field-notes/FieldNotesBrowser";
import { formatDateLong, getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Field Notes",
    description:
        "Long-form writing on software engineering, architecture, independence, statistics, and building enduring tools.",
};

export default function FieldNotesPage() {
    const { articles } = getStudioContent();

    const summaries = articles.map((doc) => ({
        frontmatter: doc.frontmatter,
        readingTimeMinutes: doc.readingTimeMinutes,
        formattedDate: formatDateLong(doc.frontmatter.publishedAt),
    }));

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <StudioPageHeader
                sector="04 / Field Notes"
                title="Writing on software, engineering, and independence."
                description={
                    <>
                        Substantive notes from building independent products, native systems, and open
                        specifications. Subscribe via{" "}
                        <a href="/rss.xml" className="text-accent underline underline-offset-3">
                            RSS
                        </a>
                        ,{" "}
                        <a href="/feed.json" className="text-accent underline underline-offset-3">
                            JSON Feed
                        </a>
                        , or{" "}
                        <a href="/atom.xml" className="text-accent underline underline-offset-3">
                            Atom
                        </a>
                        .
                    </>
                }
                metaLabel="Archive"
                metaValue={`${articles.length} Published Notes`}
            />

            <FieldNotesBrowser articles={summaries} />
        </div>
    );
}
