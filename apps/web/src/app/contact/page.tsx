import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/features/contact/ContactForm";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Contact",
    description:
        "Send a note to M.F. Miller Supply Co. directly via our Cloudflare-backed correspondence form or email Matt Miller in the Lehigh Valley.",
};

export default function ContactPage() {
    const { company } = getStudioContent();
    const turnstileSitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY || undefined;

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-12 sm:px-6 sm:py-16 space-y-14">
            <header className="max-w-3xl border-b border-border pb-8 space-y-3">
                <p className="section-kicker">Contact</p>
                <h1 className="font-editorial text-4xl font-normal tracking-[-0.025em] text-ink sm:text-5xl">
                    Write directly.
                </h1>
                <p className="text-base leading-relaxed text-ink-secondary">
                    Messages go straight to {company.founder.name} in the {company.location.display}. Use the
                    form below or email directly from your own client.
                </p>
            </header>

            <div className="grid gap-12 lg:grid-cols-12">
                <section aria-label="Correspondence form" className="lg:col-span-7">
                    <ContactForm directEmail={company.contactEmail} turnstileSitekey={turnstileSitekey} />
                </section>

                <aside className="space-y-8 border-t border-border pt-8 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
                    <div className="space-y-2">
                        <h2 className="section-kicker">Direct Email</h2>
                        <p className="font-mono text-base text-ink">
                            <a
                                href={`mailto:${company.contactEmail}`}
                                className="underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                            >
                                {company.contactEmail}
                            </a>
                        </p>
                        <p className="text-xs leading-relaxed text-ink-muted">
                            No newsletters, no automated drip sequences, no third-party CRM.
                        </p>
                    </div>

                    <div className="space-y-3 border-t border-border pt-6">
                        <h2 className="section-kicker">Verified Public Links</h2>
                        <ul className="divide-y divide-border border-y border-border text-base sm:text-sm">
                            {company.links.map((link) => (
                                <li
                                    key={link.url}
                                    className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <span className="text-ink">{link.label}</span>
                                    <a
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-[40px] items-center gap-1 font-mono text-sm text-accent hover:underline sm:min-h-0 sm:text-xs"
                                    >
                                        {link.url.replace(/^https?:\/\//, "")}
                                        <ArrowUpRight
                                            className="h-4 w-4 sm:h-3.5 sm:w-3.5"
                                            aria-hidden="true"
                                        />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="space-y-3 border-t border-border pt-6">
                        <h2 className="section-kicker">Feeds &amp; Public Data</h2>
                        <div className="flex flex-wrap gap-x-4 gap-y-2 font-mono text-xs">
                            {[
                                "/feed.xml",
                                "/atom.xml",
                                "/sitemap.xml",
                                "/llms.txt",
                                "/data/company.json",
                                "/data/products.json",
                                "/data/capabilities.json",
                            ].map((href) => (
                                <a key={href} href={href} className="text-accent hover:underline">
                                    {href}
                                </a>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
