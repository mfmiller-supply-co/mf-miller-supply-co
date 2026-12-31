import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Privacy Policy",
    description:
        "How M.F. Miller Supply Co. handles privacy on mfmillersupplyco.com: zero analytics, zero third-party cookies, local-only preferences, and minimal contact-form storage.",
};

const PRIVACY_SECTIONS = [
    {
        code: "01 // WEBSITE TELEMETRY",
        title: "Zero Trackers, Zero Ad Pixels, Zero Third-Party Cookies",
        body: "mfmillersupplyco.com is a static website. We do not run Google Analytics, Meta pixels, session-replay scripts, behavioral advertising trackers, or third-party tracking cookies. All fonts are self-hosted and all interactive Rust/WebAssembly lab demonstrations run locally inside your browser.",
    },
    {
        code: "02 // BROWSER STORAGE",
        title: "Local-Only Preferences",
        body: "When you change appearance theme, reading width, font scale, 1897 Catalog edition, custom keyboard shortcuts, or article bookmarks, those preferences are saved strictly in your browser's localStorage. They are never transmitted to our servers and can be cleared anytime from your browser settings or via the Command Palette.",
    },
    {
        code: "03 // CONTACT FORM & REACTIONS",
        title: "Minimal Edge Storage Only",
        body: "If you submit a note through /api/contact, we collect only the name, email address, topic, and message you enter, plus a one-way cryptographic hash of your IP address for rate-limiting and abuse prevention. Submissions are validated with Cloudflare Turnstile, stored in our studio Cloudflare D1 database, and forwarded to hello@mfmillersupplyco.com via Cloudflare Email Sending so we can reply. If you tap an article reaction (/api/reactions), we store only the article slug, reaction type, and a salted one-way IP hash so you can toggle reactions and we can prevent automated spam—with zero cookies, zero accounts, and zero raw IP storage. We never sell, rent, or share any submitted data with third parties or marketing lists.",
    },
    {
        code: "04 // INFRASTRUCTURE LOGS",
        title: "Edge Network Operations",
        body: "This website is served through Cloudflare Pages. Like any edge CDN, Cloudflare processes standard transient HTTP connection metadata (such as IP address, TLS negotiation, and request path) to deliver pages securely and mitigate DDoS or automated abuse.",
    },
    {
        code: "05 // PRODUCT-SPECIFIC POLICIES",
        title: "Individual Software Products",
        body: "Each M.F. Miller Supply Co. product operates under its own architecture and dedicated privacy notice. Homeberry (local-first family workspace) publishes its policy at homeberry.app/privacy, Dispersion (local-first golf caddie) publishes its policy at dispersion.mfmillersupplyco.com/privacy, and self-hosted open-source releases like Sentinel run entirely on infrastructure you control.",
    },
    {
        code: "06 // YOUR RIGHTS & DELETION",
        title: "Access or Delete Your Messages",
        body: "You may request a copy of or permanent deletion of any correspondence you submitted through mfmillersupplyco.com at any time by emailing hello@mfmillersupplyco.com (or privacy@mfmillersupplyco.com). We respond directly without automated ticket loops.",
    },
] as const;

export default function PrivacyPage() {
    const { company } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="11 / Privacy"
                title="Privacy Policy"
                description="Plain-English disclosure of what mfmillersupplyco.com collects (almost nothing), where contact notes live, and how to have anything deleted."
                metaLabel="Effective Date"
                metaValue="December 15, 2026"
            />

            <section aria-labelledby="privacy-details-heading" className="space-y-6">
                <h2 id="privacy-details-heading" className="section-kicker">
                    Data Practices
                </h2>
                <div className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                    {PRIVACY_SECTIONS.map((section) => (
                        <article
                            key={section.code}
                            className="heritage-cell grid gap-4 p-6 sm:p-8 lg:grid-cols-12"
                        >
                            <div className="space-y-1.5 lg:col-span-4">
                                <span className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-copper">
                                    {section.code}
                                </span>
                                <h3 className="font-editorial text-xl font-semibold tracking-[-0.02em] text-ink">
                                    {section.title}
                                </h3>
                            </div>
                            <p className="text-sm leading-relaxed text-ink-secondary lg:col-span-8">
                                {section.body}
                            </p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="glass-panel rounded-2xl p-6 space-y-3 text-sm text-ink-secondary">
                <h2 className="section-kicker">Studio Contact</h2>
                <p>
                    M. F. Miller Supply Co (d/b/a {company.legalDisplayName}), a Pennsylvania limited
                    liability company · {company.location.display}. Questions or deletion requests:{" "}
                    <a
                        href={`mailto:${company.contactEmail}`}
                        className="font-mono text-xs text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                    >
                        {company.contactEmail}
                    </a>
                    .
                </p>
                <div className="flex flex-wrap gap-5 pt-2 font-mono text-xs">
                    <Link
                        href="/terms"
                        className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                    >
                        Terms of Service →
                    </Link>
                    <a
                        href="https://homeberry.app/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Homeberry Privacy Policy ↗
                    </a>
                    <a
                        href="https://dispersion.mfmillersupplyco.com/privacy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Dispersion Privacy Policy ↗
                    </a>
                </div>
            </section>
        </div>
    );
}
