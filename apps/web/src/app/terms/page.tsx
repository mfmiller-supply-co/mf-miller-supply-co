import type { Metadata } from "next";
import Link from "next/link";
import { StudioPageHeader } from "@/components/layout/StudioPageHeader";
import { getStudioContent } from "@/lib/studio-data";

export const metadata: Metadata = {
    title: "Terms of Service",
    description:
        "Plain-English Terms of Service governing mfmillersupplyco.com, interactive demonstrations, open-source repositories, and studio trademarks.",
};

const TERMS_SECTIONS = [
    {
        code: "01 // SCOPE",
        title: "Use of mfmillersupplyco.com",
        body: "These Terms govern your access to mfmillersupplyco.com, its editorial Field Notes, interactive Rust/WebAssembly lab demonstrations, machine-readable endpoints, and contact form, operated by M. F. Miller Supply Co (doing business as M.F. Miller Supply Co.), a Pennsylvania limited liability company. Paid software products, App Store applications, or hosted services may include additional product-specific terms at the time of download or purchase.",
    },
    {
        code: "02 // OPEN-SOURCE LICENSES",
        title: "Permissive Source Code Terms Take Precedence",
        body: "Our published open-source repositories (including Sentinel, Sentinel Studio, Homeberry Sync, Homeberry Hub, Dispersion Math, Course Atlas Spec, Faro, and Prism) are licensed under the specific MIT or Apache-2.0 license included in each repository. Nothing in these website Terms restricts rights granted to you under those open-source licenses.",
    },
    {
        code: "03 // INTELLECTUAL PROPERTY",
        title: "Brand Marks & Authored Editorial Content",
        body: "Except where explicitly open-sourced, the M.F. Miller Supply Co. name, studio crest, product marks (Homeberry, Dispersion, Sentinel), original illustrations, and Field Notes essays remain the property of M.F. Miller Supply Co. You may quote and link to our public writing with attribution; please do not imply endorsement or redistribute studio brand marks as your own.",
    },
    {
        code: "04 // ACCEPTABLE USE",
        title: "Respectful Access & Automated Agents",
        body: "Automated agents and readers are welcome to consume our public Markdown twins, /llms.txt, and structured JSON endpoints under the Content-Signal policy published in our HTTP headers (search=yes, ai-input=yes, ai-train=no). You agree not to abuse, flood, attempt to bypass Turnstile verification on /api/contact, or interfere with the availability of the website.",
    },
    {
        code: "05 // DISCLAIMERS",
        title: "Provided As-Is Without Warranty",
        body: 'This website, its essays, and interactive computational demonstrations are provided for informational and demonstration purposes on an "as is" and "as available" basis, without warranties of any kind, express or implied, including merchantability, fitness for a particular purpose, or non-infringement.',
    },
    {
        code: "06 // LIMITATION OF LIABILITY & GOVERNING LAW",
        title: "Pennsylvania Law",
        body: "To the maximum extent permitted by applicable law, M. F. Miller Supply Co (doing business as M.F. Miller Supply Co.) shall not be liable for any indirect, incidental, consequential, or special damages arising out of your use of this website. These Terms are governed by the laws of the Commonwealth of Pennsylvania, without regard to conflict-of-law principles.",
    },
] as const;

export default function TermsPage() {
    const { company } = getStudioContent();

    return (
        <div className="mx-auto max-w-[var(--studio-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-12">
            <StudioPageHeader
                sector="12 / Terms"
                title="Terms of Service"
                description="Straightforward terms for using mfmillersupplyco.com, our interactive lab demos, and our published brand materials."
                metaLabel="Effective Date"
                metaValue="December 15, 2026"
            />

            <section aria-labelledby="terms-details-heading" className="space-y-6">
                <h2 id="terms-details-heading" className="section-kicker">
                    Terms &amp; Conditions
                </h2>
                <div className="heritage-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                    {TERMS_SECTIONS.map((section) => (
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
                <h2 className="section-kicker">Questions</h2>
                <p>
                    M. F. Miller Supply Co (d/b/a {company.legalDisplayName}), a Pennsylvania limited
                    liability company · {company.location.display}. Reach us directly at{" "}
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
                        href="/privacy"
                        className="text-ink underline decoration-border-strong underline-offset-4 hover:text-accent"
                    >
                        Privacy Policy →
                    </Link>
                    <Link
                        href="/open-works"
                        className="text-ink-muted underline underline-offset-4 hover:text-ink"
                    >
                        Open Works &amp; Licenses →
                    </Link>
                </div>
            </section>
        </div>
    );
}
