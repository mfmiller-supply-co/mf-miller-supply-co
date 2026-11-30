import { ExternalLink, Mail } from "lucide-react";
import type { Metadata } from "next";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Contact",
    description:
        "Direct contact details and verified public links for M.F. Miller Supply Co. and founder Matt Miller.",
};

export default function ContactPage() {
    const { company } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-12">
            <header className="max-w-3xl border-b border-border pb-8 space-y-3">
                <p className="section-kicker">Contact</p>
                <h1 className="font-editorial text-4xl font-medium tracking-tight text-ink">
                    Direct correspondence, no intermediaries.
                </h1>
                <p className="text-base leading-relaxed text-ink-secondary">
                    No lead-capture forms, no CRM funnels, and no automated marketing sequences. If you have a
                    question about Homeberry, Dispersion, Open Works, or the studio, write directly.
                </p>
            </header>

            <div className="grid gap-6 md:grid-cols-2">
                <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 space-y-4">
                    <h2 className="section-kicker">Direct Email</h2>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                        Correspondence goes straight to founder{" "}
                        <strong className="text-ink">{company.founder.name}</strong> in the{" "}
                        {company.location.display}.
                    </p>
                    <a
                        href={`mailto:${company.contactEmail}`}
                        className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-accent bg-accent-soft px-4 py-2.5 font-mono text-sm font-medium text-accent hover:opacity-90"
                    >
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        {company.contactEmail}
                    </a>
                </section>

                <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 space-y-4">
                    <h2 className="section-kicker">Verified Public Links</h2>
                    <ul className="divide-y divide-border text-sm">
                        {company.links.map((link) => (
                            <li key={link.url} className="flex items-center justify-between py-2.5">
                                <span className="font-medium text-ink">{link.label}</span>
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 font-mono text-xs text-accent hover:underline"
                                >
                                    {link.url.replace(/^https?:\/\//, "")}
                                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section className="rounded-[var(--radius-md)] border border-border bg-surface p-6 space-y-3">
                <h2 className="section-kicker">Feeds &amp; Machine-Readable Endpoints</h2>
                <p className="text-sm text-ink-secondary">
                    For RSS readers, software tools, and agents verifying published studio metadata:
                </p>
                <div className="flex flex-wrap gap-2 pt-1 font-mono text-xs">
                    {[
                        "/feed.xml",
                        "/atom.xml",
                        "/sitemap.xml",
                        "/llms.txt",
                        "/data/company.json",
                        "/data/products.json",
                        "/data/open-works.json",
                        "/data/experiments.json",
                        "/data/releases.json",
                        "/data/capabilities.json",
                    ].map((href) => (
                        <a
                            key={href}
                            href={href}
                            className="rounded-[var(--radius-xs)] border border-border bg-bg px-2.5 py-1 text-accent hover:border-border-strong hover:underline"
                        >
                            {href}
                        </a>
                    ))}
                </div>
            </section>
        </div>
    );
}
