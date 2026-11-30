import { ArrowUpRight } from "lucide-react";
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
                <h1 className="font-editorial text-4xl font-normal tracking-[-0.025em] text-ink sm:text-5xl">
                    Write directly.
                </h1>
                <p className="text-base leading-relaxed text-ink-secondary">
                    No contact form or CRM funnel. Email goes straight to {company.founder.name} in the{" "}
                    {company.location.display}.
                </p>
            </header>

            <div className="grid gap-12 lg:grid-cols-12">
                <section className="lg:col-span-6 space-y-3">
                    <h2 className="section-kicker">Email</h2>
                    <p className="font-mono text-lg text-ink">
                        <a
                            href={`mailto:${company.contactEmail}`}
                            className="underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                        >
                            {company.contactEmail}
                        </a>
                    </p>
                </section>

                <section className="lg:col-span-6 space-y-3">
                    <h2 className="section-kicker">Verified Public Links</h2>
                    <ul className="divide-y divide-border border-y border-border text-sm">
                        {company.links.map((link) => (
                            <li key={link.url} className="flex items-center justify-between py-3">
                                <span className="text-ink">{link.label}</span>
                                <a
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline"
                                >
                                    {link.url.replace(/^https?:\/\//, "")}
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <section className="border-t border-border pt-8 space-y-3">
                <h2 className="section-kicker">Feeds &amp; Public Data</h2>
                <div className="flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs">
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
                        <a key={href} href={href} className="text-accent hover:underline">
                            {href}
                        </a>
                    ))}
                </div>
            </section>
        </div>
    );
}
