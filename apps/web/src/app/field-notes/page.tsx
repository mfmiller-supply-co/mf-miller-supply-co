import type { Metadata } from "next";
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
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-10">
            <header className="max-w-3xl border-b border-border pb-8">
                <p className="section-kicker">Field Notes</p>
                <h1 className="mt-2 font-editorial text-4xl font-medium tracking-tight text-ink">
                    Writing on software, engineering, and independence.
                </h1>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">
                    Substantive notes from building independent products, native systems, and open
                    specifications. Subscribe via{" "}
                    <a href="/feed.xml" className="text-accent underline underline-offset-3">
                        RSS
                    </a>{" "}
                    or{" "}
                    <a href="/atom.xml" className="text-accent underline underline-offset-3">
                        Atom
                    </a>
                    .
                </p>
            </header>

            <FieldNotesBrowser articles={summaries} />
        </div>
    );
}
