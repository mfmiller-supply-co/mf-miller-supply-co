"use client";

import type {
    ArticleFrontmatter,
    CompanyInfo,
    ExperimentFrontmatter,
    OpenWorkFrontmatter,
    ProductFrontmatter,
} from "@studio/contracts";
import { ArrowRight, Check, Plus, Scissors, Stamp } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CatalogEngraving } from "@/components/studio/CatalogEngravings";
import { ShotDispersionExplorer } from "@/features/lab/ShotDispersionExplorer";
import { playDetentClick } from "@/lib/detent-audio";

interface CatalogHomeSpreadProps {
    company: CompanyInfo;
    products: Array<{ frontmatter: ProductFrontmatter }>;
    openWorks: Array<{ frontmatter: OpenWorkFrontmatter }>;
    articles: Array<{ frontmatter: ArticleFrontmatter; readingTimeMinutes: number }>;
    experiments: Array<{ frontmatter: ExperimentFrontmatter }>;
}

const SEARS_PITCH: Record<
    ProductFrontmatter["accentTheme"],
    {
        lotNo: string;
        department: string;
        headline: string;
        priceBanner: string;
        shippingWeight: string;
        pitch: string;
        warrant: string;
    }
> = {
    homeberry: {
        lotNo: "NO. 26M-001",
        department: "DEPT. A · DOMESTIC & PANTRY",
        headline: "THE CELEBRATED FAMILY LEDGER & HOUSEHOLD KEEPER!",
        priceBanner: "PRIVATE BETA · $0 CLOUD RENT",
        shippingWeight: "Native Apple · Local SQLite",
        pitch: "NEVER AGAIN surrender your family's recipes, grocery aisles, school flyers, or caregiver instructions to a distant SaaS landlord! Built natively in Swift 6 & Rust with on-device Vision OCR, exact Markdown recovery, and an optional zero-knowledge Household Hub.",
        warrant: "Warranted 100% Offline-Capable · Zero Mandatory Accounts",
    },
    dispersion: {
        lotNo: "NO. 26M-002",
        department: "DEPT. B · SPORTING & FIELD",
        headline: "MILLER'S SCIENTIFIC GOLFING RANGEFINDER & COMPASS!",
        priceBanner: "$0.00 / YR · GUARANTEED FREE",
        shippingWeight: "8.8 MB Atlas · 32,579 Courses",
        pitch: "DO NOT BE DECEIVED by reckless single-number averages! Packed with 32,579 world courses inside a single 8.8-megabyte offline SQLite atlas. Models every club as an honest two-dimensional Gaussian spread so you clear the creek and hold the green.",
        warrant: "MIT-Licensed Math Core · Zero Subscriptions",
    },
    sentinel: {
        lotNo: "NO. 26M-003",
        department: "DEPT. C · TELEGRAPH & WIRE",
        headline: "THE CAST-IRON HOUSEHOLD CONTROL DECK & BRIDGE!",
        priceBanner: "FREE & OPEN · APACHE 2.0",
        shippingWeight: "1 Rust Binary · v0.1.0 Live",
        pitch: "ONE STURDY SELF-HOSTED BINARY commands your parlor lamps, thermostats, zero-transcode doorbell cameras, Apple HomeKit bridge, 6 Winamp-style skins, and house operations ledger over your own local wire — with zero cloud tether!",
        warrant: "Open Source v0.1.0 on GitHub · ChaCha20 Encrypted",
    },
};

const SHIPPING_METHODS = [
    { id: "wire", label: "Direct HTTPS Wire (Instant · $0.00)" },
    { id: "lan", label: "Air-Gapped Parlor LAN (Zero Cloud · $0.00)" },
    { id: "boxcar", label: "Self-Hosted Docker Boxcar (Multi-Arch · $0.00)" },
] as const;

export function CatalogHomeSpread({
    company,
    products,
    openWorks,
    articles,
    experiments,
}: CatalogHomeSpreadProps) {
    const [crateSlugs, setCrateSlugs] = useState<string[]>(["homeberry", "sentinel"]);
    const [shipping, setShipping] = useState<string>("wire");
    const [stamped, setStamped] = useState(false);

    const toggleCrateItem = (slug: string) => {
        playDetentClick("switch");
        setStamped(false);
        setCrateSlugs((prev) =>
            prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
        );
    };

    const selectedProducts = products.filter((p) => crateSlugs.includes(p.frontmatter.slug));

    return (
        <div
            data-testid="catalog-home-spread"
            className="mx-auto max-w-[var(--studio-max-width)] px-4 py-8 sm:px-6 sm:py-10 space-y-12"
        >
            {/* FRONT-COVER BROADSHEET BANNER */}
            <section className="catalog-double-frame relative overflow-hidden p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1b140d] pb-3 font-mono text-[0.68rem] font-bold uppercase tracking-[0.14em] text-[#3c2e1f]">
                    <span>VOL. I · NO. 26 · AUTUMN &amp; WINTER SUPPLY BOOK</span>
                    <span className="text-[#8f1d14]">ALL GOODS PACKED IN LEHIGH VALLEY, PENNA.</span>
                </div>

                <div className="mt-5 grid gap-6 lg:grid-cols-12 lg:items-center">
                    <div className="space-y-4 lg:col-span-8">
                        <p className="font-mono text-xs font-bold uppercase tracking-[0.16em] text-[#8f1d14]">
                            ☛ READ THIS BEFORE PAYING ANOTHER MONTHLY SUBSCRIPTION!
                        </p>
                        <h1 className="catalog-woodtype text-3xl leading-[1.04] text-[#1b140d] sm:text-5xl">
                            Software for the Things That Matter — Built Like Dry Goods Worth Keeping!
                        </h1>
                        <p className="font-editorial text-base leading-relaxed text-[#3c2e1f] sm:text-lg">
                            {company.positioning} Crafted by proprietor{" "}
                            <Link
                                href="/about"
                                className="font-semibold text-[#1b140d] underline decoration-[#8f1d14] underline-offset-4 hover:text-[#8f1d14]"
                            >
                                {company.founder.name}
                            </Link>{" "}
                            in {company.location.display}. Examine our wares below, test our live Rust &amp;
                            WebAssembly demonstration apparatus, or clip the mail-order blank at the bottom of
                            the sheet.
                        </p>
                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <a
                                href="#sears-department-goods"
                                className="catalog-price-ribbon inline-flex min-h-[44px] items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] transition-transform active:translate-y-0.5 sm:min-h-0"
                            >
                                Browse Staple Goods ↓
                            </a>
                            <a
                                href="#sears-order-blank"
                                className="inline-flex min-h-[44px] items-center gap-2 border-2 border-dashed border-[#1b140d] bg-[#fbf3de] px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#1b140d] hover:bg-[#e4d3ae] sm:min-h-0"
                            >
                                <Scissors className="h-3.5 w-3.5 text-[#8f1d14]" aria-hidden="true" />
                                Jump to Order Blank ({crateSlugs.length})
                            </a>
                        </div>
                    </div>

                    {/* Authentic Sears "OUR IRON-CLAD GUARANTEE" sidebar plaque */}
                    <aside className="border-2 border-[#1b140d] bg-[#efe0be] p-4 text-center space-y-2.5 lg:col-span-4">
                        <div className="border-b border-[#1b140d] pb-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.18em] text-[#8f1d14]">
                            ★ Our Iron-Clad Guarantee ★
                        </div>
                        <p className="font-editorial text-sm italic leading-snug text-[#1b140d]">
                            &ldquo;Every piece of software listed in this catalogue is warranted free of
                            tracking pixels, cookie peddlers, and artificial cloud rent.&rdquo;
                        </p>
                        <dl className="grid grid-cols-2 gap-2 border-t border-[#1b140d]/40 pt-2.5 font-mono text-[0.66rem] uppercase">
                            <div className="border border-[#1b140d]/40 bg-[#f6ecd4] p-1.5">
                                <dt className="text-[#65503a]">Trackers</dt>
                                <dd className="font-bold text-[#1b140d]">ZERO (0)</dd>
                            </div>
                            <div className="border border-[#1b140d]/40 bg-[#f6ecd4] p-1.5">
                                <dt className="text-[#65503a]">Open Repos</dt>
                                <dd className="font-bold text-[#8f1d14]">{openWorks.length} GRATIS</dd>
                            </div>
                        </dl>
                    </aside>
                </div>
            </section>

            {/* DEPARTMENT I — 3-COLUMN SEARS CATALOGUE MERCHANDISE SPREAD */}
            <section id="sears-department-goods" className="space-y-6">
                <div className="text-center space-y-1.5">
                    <div className="catalog-rule-heavy" />
                    <p className="pt-2 font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#8f1d14]">
                        ✦ Department I · Staple Software &amp; Household Apparatus ✦
                    </p>
                    <h2 className="catalog-woodtype text-2xl text-[#1b140d] sm:text-4xl">
                        First-Class Tools Sold Direct From the Workbench
                    </h2>
                    <p className="font-editorial text-sm italic text-[#3c2e1f]">
                        Every article pictured below is engraved from actual working machinery — click any
                        item to clip it into your Mail-Order Crate or inspect its full specification sheet.
                    </p>
                    <div className="catalog-rule-heavy" />
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {products.map(({ frontmatter: p }) => {
                        const meta = SEARS_PITCH[p.accentTheme];
                        const inCrate = crateSlugs.includes(p.slug);
                        return (
                            <article
                                key={p.slug}
                                data-testid={`catalog-item-${p.slug}`}
                                className="catalog-double-frame flex flex-col justify-between p-4 sm:p-5"
                            >
                                <div className="space-y-3.5">
                                    {/* Top Lot + Dept strip */}
                                    <div className="flex items-center justify-between gap-2 border-b border-[#1b140d] pb-2 font-mono text-[0.64rem] font-bold uppercase tracking-[0.12em]">
                                        <span className="text-[#8f1d14]">{meta.lotNo}</span>
                                        <span className="text-[#3c2e1f]">{meta.department}</span>
                                    </div>

                                    {/* Woodcut copperplate illustration */}
                                    <div className="catalog-engraving-plate flex items-center justify-center p-3">
                                        <CatalogEngraving theme={p.accentTheme} />
                                    </div>

                                    {/* Headline & Price Ribbon */}
                                    <div className="space-y-2 text-center">
                                        <h3 className="catalog-woodtype text-xl leading-tight text-[#1b140d]">
                                            <Link
                                                href={`/products/${p.slug}`}
                                                className="hover:text-[#8f1d14] hover:underline"
                                            >
                                                {p.name}
                                            </Link>
                                        </h3>
                                        <p className="font-mono text-[0.68rem] font-bold uppercase leading-snug tracking-[0.06em] text-[#3c2e1f]">
                                            {meta.headline}
                                        </p>
                                        <div className="inline-block catalog-price-ribbon px-3 py-1 font-mono text-xs font-bold uppercase tracking-[0.1em]">
                                            {meta.priceBanner}
                                        </div>
                                    </div>

                                    {/* Dense authentic mail-order copy */}
                                    <p className="font-editorial text-sm leading-relaxed text-[#1b140d]">
                                        {meta.pitch}
                                    </p>

                                    <ul className="space-y-1 border-y border-dashed border-[#1b140d]/60 py-2.5 font-mono text-[0.68rem] text-[#3c2e1f]">
                                        <li>
                                            <strong className="text-[#1b140d]">SPEC:</strong>{" "}
                                            {meta.shippingWeight}
                                        </li>
                                        <li>
                                            <strong className="text-[#1b140d]">WARRANT:</strong>{" "}
                                            {meta.warrant}
                                        </li>
                                        <li>
                                            <strong className="text-[#1b140d]">PLATFORMS:</strong>{" "}
                                            {p.platforms.slice(0, 3).join(" · ")}
                                        </li>
                                    </ul>
                                </div>

                                {/* Actions */}
                                <div className="mt-4 space-y-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleCrateItem(p.slug)}
                                        data-testid={`catalog-crate-btn-${p.slug}`}
                                        className={`flex min-h-[42px] w-full items-center justify-center gap-2 border-2 border-[#1b140d] px-3 py-2 font-mono text-xs font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                                            inCrate
                                                ? "bg-[#214e34] text-[#fbf4e2]"
                                                : "bg-[#efe0be] text-[#1b140d] hover:bg-[#e4d3ae]"
                                        }`}
                                    >
                                        {inCrate ? (
                                            <>
                                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                                Clipped in Order Crate
                                            </>
                                        ) : (
                                            <>
                                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                                Clip to Order Crate
                                            </>
                                        )}
                                    </button>
                                    <Link
                                        href={`/products/${p.slug}`}
                                        className="flex min-h-[38px] w-full items-center justify-center gap-1.5 border border-[#1b140d] bg-[#fbf3de] px-3 py-1.5 font-mono text-[0.7rem] font-bold uppercase tracking-[0.08em] text-[#8f1d14] hover:bg-[#8f1d14] hover:text-[#fbf4e2]"
                                    >
                                        Inspect Full Spec Sheet ☛
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* DEPARTMENT II — OPEN-SOURCE HARDWARE PARTS & SPECIFICATIONS */}
            <section className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1b140d] pb-2">
                    <div>
                        <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#8f1d14]">
                            ✦ Department II · Replacement Parts, Sync Hubs &amp; Math Gears ✦
                        </p>
                        <h2 className="catalog-woodtype mt-1 text-2xl text-[#1b140d] sm:text-3xl">
                            Open-Source Components (Supplied Gratis!)
                        </h2>
                    </div>
                    <Link
                        href="/open-works"
                        className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#8f1d14] underline underline-offset-4 hover:text-[#1b140d]"
                    >
                        Complete Parts Ledger →
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                    {openWorks.map(({ frontmatter: w }, idx) => (
                        <article
                            key={w.slug}
                            className="flex flex-col justify-between border-2 border-[#1b140d] bg-[#f6ecd4] p-4 shadow-[3px_3px_0_rgba(27,20,13,0.14)]"
                        >
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-[#1b140d]/60 pb-1.5 font-mono text-[0.66rem] font-bold uppercase">
                                    <span className="text-[#8f1d14]">PART NO. OS-0{idx + 1}</span>
                                    <span className="border border-[#1b140d] bg-[#efe0be] px-1.5 py-0.5 text-[#1b140d]">
                                        {w.license} · FREE
                                    </span>
                                </div>
                                <h3 className="font-mono text-base font-bold text-[#1b140d]">
                                    <Link
                                        href={`/open-works/${w.slug}`}
                                        className="hover:text-[#8f1d14] hover:underline"
                                    >
                                        {w.name}
                                    </Link>
                                </h3>
                                <p className="font-editorial text-sm leading-relaxed text-[#3c2e1f]">
                                    {w.summary}
                                </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between border-t border-[#1b140d]/30 pt-2 font-mono text-[0.68rem]">
                                <span className="text-[#65503a]">{w.languages.join(" · ")}</span>
                                <Link
                                    href={`/open-works/${w.slug}`}
                                    className="font-bold uppercase text-[#8f1d14] hover:underline"
                                >
                                    Examine Part ☛
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* DEPARTMENT III — LIVE PARLOR DEMONSTRATION APPARATUS */}
            {experiments[0] ? (
                <section className="space-y-5">
                    <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1b140d] pb-2">
                        <div>
                            <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#8f1d14]">
                                ✦ Department III · Working Mechanical Demonstrator ✦
                            </p>
                            <h2 className="catalog-woodtype mt-1 text-2xl text-[#1b140d] sm:text-3xl">
                                Fig. IV — Live Rust &amp; WebAssembly Ballistics Table
                            </h2>
                        </div>
                        <Link
                            href="/lab"
                            className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#8f1d14] underline underline-offset-4 hover:text-[#1b140d]"
                        >
                            All {experiments.length} Demonstrators →
                        </Link>
                    </div>
                    <ShotDispersionExplorer compact />
                </section>
            ) : null}

            {/* DEPARTMENT IV — ALMANAC & BENCH NOTES */}
            <section className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-[#1b140d] pb-2">
                    <div>
                        <p className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#8f1d14]">
                            ✦ Department IV · The Lehigh Valley Almanac ✦
                        </p>
                        <h2 className="catalog-woodtype mt-1 text-2xl text-[#1b140d] sm:text-3xl">
                            Essays, Treatises &amp; Bench Dispatches
                        </h2>
                    </div>
                    <Link
                        href="/field-notes"
                        className="font-mono text-xs font-bold uppercase tracking-[0.1em] text-[#8f1d14] underline underline-offset-4 hover:text-[#1b140d]"
                    >
                        All Field Notes →
                    </Link>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {articles.map(({ frontmatter: a, readingTimeMinutes }) => (
                        <article
                            key={a.slug}
                            className="flex flex-col justify-between border-2 border-[#1b140d] bg-[#f6ecd4] p-4"
                        >
                            <div className="space-y-2">
                                <div className="font-mono text-[0.64rem] font-bold uppercase tracking-[0.12em] text-[#65503a]">
                                    {a.publishedAt} · {readingTimeMinutes} Min Read
                                </div>
                                <h3 className="font-editorial text-xl font-bold leading-snug text-[#1b140d]">
                                    <Link
                                        href={`/field-notes/${a.slug}`}
                                        className="hover:text-[#8f1d14] hover:underline"
                                    >
                                        {a.title}
                                    </Link>
                                </h3>
                                <p className="font-editorial text-sm leading-relaxed text-[#3c2e1f]">
                                    {a.summary}
                                </p>
                            </div>
                            <Link
                                href={`/field-notes/${a.slug}`}
                                className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-[#8f1d14] hover:underline"
                            >
                                Read Dispatch
                                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                        </article>
                    ))}
                </div>
            </section>

            {/* DEPARTMENT V — INTERACTIVE SCISSOR-CUT MAIL-ORDER COUPON */}
            <section id="sears-order-blank" className="catalog-coupon relative overflow-hidden p-5 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#1b140d] pb-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#8f1d14]">
                    <span className="inline-flex items-center gap-1.5">
                        <Scissors className="h-4 w-4" aria-hidden="true" />
                        Cut Along Dotted Line · Mail-Order Blank No. 26
                    </span>
                    <span className="text-[#1b140d]">POSTAGE PREPAID · SEND NO MONEY</span>
                </div>

                <div className="mt-5 grid gap-6 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                        <h2 className="catalog-woodtype text-2xl text-[#1b140d]">
                            Your Dry Goods &amp; Software Crate
                        </h2>
                        {selectedProducts.length === 0 ? (
                            <p className="border border-dashed border-[#1b140d]/60 bg-[#f6ecd4] p-4 font-editorial text-sm italic text-[#3c2e1f]">
                                Your crate is empty! Clip any apparatus from Department I above to fill your
                                mail-order blank.
                            </p>
                        ) : (
                            <ul className="divide-y divide-dashed divide-[#1b140d]/50 border-y border-[#1b140d] bg-[#f6ecd4]">
                                {selectedProducts.map(({ frontmatter: p }) => {
                                    const meta = SEARS_PITCH[p.accentTheme];
                                    return (
                                        <li
                                            key={p.slug}
                                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 font-mono text-xs"
                                        >
                                            <div>
                                                <span className="font-bold text-[#8f1d14]">{meta.lotNo}</span>{" "}
                                                — <span className="font-bold text-[#1b140d]">{p.name}</span>
                                                <span className="ml-2 text-[#65503a]">
                                                    ({meta.shippingWeight})
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className="font-bold text-[#214e34]">$0.00 RENT</span>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleCrateItem(p.slug)}
                                                    className="text-[0.68rem] uppercase text-[#8f1d14] underline cursor-pointer"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}

                        <fieldset className="space-y-2">
                            <legend className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.12em] text-[#3c2e1f]">
                                Select Dispatch Conveyance:
                            </legend>
                            <div className="grid gap-2 sm:grid-cols-3">
                                {SHIPPING_METHODS.map((m) => (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => {
                                            playDetentClick("dial");
                                            setShipping(m.id);
                                        }}
                                        aria-pressed={shipping === m.id}
                                        className={`border border-[#1b140d] px-3 py-2 text-left font-mono text-[0.68rem] transition-colors cursor-pointer ${
                                            shipping === m.id
                                                ? "bg-[#1b140d] font-bold text-[#fbf4e2]"
                                                : "bg-[#f6ecd4] text-[#1b140d] hover:bg-[#e4d3ae]"
                                        }`}
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </fieldset>
                    </div>

                    <div className="relative flex flex-col justify-between border-2 border-[#1b140d] bg-[#f6ecd4] p-4 lg:col-span-5">
                        <div className="space-y-2 font-mono text-xs">
                            <div className="border-b border-[#1b140d] pb-2 text-center font-bold uppercase tracking-[0.14em] text-[#1b140d]">
                                Remittance Ledger
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#3c2e1f]">Items Clipped</span>
                                <span className="font-bold">{selectedProducts.length}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#3c2e1f]">Cloud Subscription Tax</span>
                                <span className="font-bold text-[#214e34]">$0.00</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-[#3c2e1f]">Tracking Pixels Enclosed</span>
                                <span className="font-bold text-[#214e34]">NONE (0)</span>
                            </div>
                            <div className="flex justify-between border-t-2 border-[#1b140d] pt-2 text-sm font-bold">
                                <span>TOTAL DUE</span>
                                <span className="text-[#8f1d14]">$0.00</span>
                            </div>
                        </div>

                        {stamped ? (
                            <div
                                data-testid="catalog-order-stamped"
                                className="my-4 catalog-rubber-stamp p-3 text-center font-mono text-xs font-bold uppercase tracking-[0.14em]"
                            >
                                ★ PAID IN FULL · WARRANTED GENUINE ★
                                <div className="mt-1 text-[0.64rem] font-normal tracking-[0.1em]">
                                    PACKED IN LEHIGH VALLEY, PENNA. · ZERO TRACKERS
                                </div>
                            </div>
                        ) : null}

                        <div className="mt-4 space-y-2">
                            <button
                                type="button"
                                data-testid="catalog-stamp-order-btn"
                                onClick={() => {
                                    playDetentClick("stamp");
                                    setStamped(true);
                                }}
                                className="catalog-price-ribbon flex min-h-[44px] w-full items-center justify-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase tracking-[0.12em] cursor-pointer"
                            >
                                <Stamp className="h-4 w-4" aria-hidden="true" />
                                {stamped ? "Order Stamped — Stamp Again!" : "Stamp & Dispatch Order ☛"}
                            </button>
                            <Link
                                href="/contact"
                                className="flex min-h-[38px] w-full items-center justify-center border border-[#1b140d] bg-[#efe0be] px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-[#1b140d] hover:bg-[#e4d3ae]"
                            >
                                Or Telegraph Proprietor Directly ({company.contactEmail}) →
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
