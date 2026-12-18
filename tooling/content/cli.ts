import fs from "node:fs";
import path from "node:path";
import { createStudioCommandRegistry } from "@studio/commands";
import { loadStudioContent, validateStudioContent } from "@studio/content";
import { SCHEMA_VERSION, type SearchDocument } from "@studio/contracts";
import { buildSearchIndex } from "@studio/search";
import { generateAgentArtifacts } from "./agent-artifacts";
import { generateOpenGraphImages } from "./og";

const REPO_ROOT = path.resolve(import.meta.dirname, "..", "..");
const CONTENT_DIR = path.join(REPO_ROOT, "content");
const PUBLIC_DIR = path.join(REPO_ROOT, "apps", "web", "public");
const DATA_DIR = path.join(PUBLIC_DIR, "data");

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function toIsoTimestamp(dateStr: string): string {
    return `${dateStr}T12:00:00.000Z`;
}

function getLatestDate(dates: string[]): string {
    const sorted = dates.filter(Boolean).sort();
    return sorted[sorted.length - 1] ?? "2026-11-30";
}

function writeJson(filePath: string, data: unknown): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${JSON.stringify(data, null, 4)}\n`, "utf8");
}

function cmdValidate(): number {
    const issues = validateStudioContent(CONTENT_DIR);
    if (issues.length === 0) {
        const published = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: false });
        const all = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: true });
        const draftCount = all.articles.length - published.articles.length;
        console.log(
            `Content validation passed: ${published.products.length} products, ${published.openWorks.length} open works, ${published.experiments.length} experiments, ${published.articles.length} published articles (${draftCount} draft excluded), ${published.releases.length} releases.`,
        );
        return 0;
    }

    for (const issue of issues) {
        console.error(`[${issue.severity.toUpperCase()}] ${issue.file}: ${issue.message}`);
    }
    return 1;
}

async function cmdBuild(): Promise<number> {
    const validationCode = cmdValidate();
    if (validationCode !== 0) {
        return validationCode;
    }

    const content = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: false });
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || content.company.siteUrl).replace(/\/$/, "");
    const deterministicDate = getLatestDate([
        content.company.lastVerifiedAt,
        ...content.products.map((p) => p.frontmatter.lastVerifiedAt),
        ...content.openWorks.map((w) => w.frontmatter.lastVerifiedAt),
        ...content.experiments.map((e) => e.frontmatter.lastVerifiedAt),
        ...content.articles.map((a) => a.frontmatter.updatedAt ?? a.frontmatter.publishedAt),
        ...content.releases.map((r) => r.frontmatter.date),
    ]);
    const generatedAt = toIsoTimestamp(deterministicDate);

    fs.mkdirSync(DATA_DIR, { recursive: true });

    // 1. Canonical public JSON manifests
    writeJson(path.join(DATA_DIR, "company.json"), {
        ...content.company,
        siteUrl,
        generatedAt,
    });

    writeJson(path.join(DATA_DIR, "products.json"), {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        items: content.products.map((p) => ({
            ...p.frontmatter,
            url: `${siteUrl}/products/${p.frontmatter.slug}`,
        })),
    });

    writeJson(path.join(DATA_DIR, "open-works.json"), {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        items: content.openWorks.map((w) => ({
            ...w.frontmatter,
            url: `${siteUrl}/open-works/${w.frontmatter.slug}`,
        })),
    });

    writeJson(path.join(DATA_DIR, "experiments.json"), {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        items: content.experiments.map((e) => ({
            ...e.frontmatter,
            url: `${siteUrl}/lab/${e.frontmatter.slug}`,
        })),
    });

    writeJson(path.join(DATA_DIR, "releases.json"), {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        items: content.releases.map((r) => ({
            ...r.frontmatter,
            url: `${siteUrl}/changelog#${r.frontmatter.slug}`,
        })),
    });

    // 2. Machine-readable command capability manifest
    const registry = createStudioCommandRegistry();
    writeJson(path.join(DATA_DIR, "capabilities.json"), registry.exportCapabilities(siteUrl, generatedAt));

    // 3. Static local search index (published content only)
    const searchDocs: SearchDocument[] = [
        {
            id: "page:home",
            kind: "page",
            title: "M.F. Miller Supply Co.",
            subtitle: content.company.tagline,
            summary: content.company.positioning,
            href: "/",
            keywords: ["studio", "home", "lehigh valley", "independent software"],
        },
        {
            id: "page:principles",
            kind: "page",
            title: "Operating Principles",
            subtitle: "How M.F. Miller Supply Co. designs and builds software",
            summary:
                "Privacy and trust, distribute when necessary, open source what we can, exhaust native solutions, build with leverage, build to endure.",
            href: "/principles",
            keywords: ["principles", "philosophy", "local-first", "native", "privacy"],
        },
        {
            id: "page:about",
            kind: "page",
            title: "About M.F. Miller Supply Co.",
            subtitle: "Independent founder-operated software studio in the Lehigh Valley",
            summary: content.company.founder.summary,
            href: "/about",
            keywords: ["about", "founder", "matt miller", "lehigh valley", "pennsylvania"],
        },
        {
            id: "page:contact",
            kind: "page",
            title: "Contact",
            subtitle: "Direct contact and verified public links",
            summary: "Reach Matt Miller and M.F. Miller Supply Co. directly.",
            href: "/contact",
            keywords: ["contact", "email", "github", "links"],
        },
        {
            id: "page:support",
            kind: "page",
            title: "Product Support",
            subtitle: "Direct studio help, product issue trackers, live status, and security disclosure",
            summary:
                "Direct support for Homeberry, Dispersion, Sentinel, and M.F. Miller Supply Co. open works, plus live service status and /.well-known/security.txt.",
            href: "/support",
            keywords: [
                "support",
                "help",
                "homeberry",
                "dispersion",
                "sentinel",
                "issues",
                "status",
                "security",
            ],
            category: "studio",
            date: deterministicDate,
        },
        {
            id: "page:press",
            kind: "page",
            title: "Press & Media Kit",
            subtitle: "Studio fact sheet, official boilerplate, founder bio, downloadable logos, and feeds",
            summary:
                "Verified studio background, copyable boilerplate and founder bio, downloadable SVG/PNG marks, press contact, and tracker-free RSS and JSON feeds for M.F. Miller Supply Co.",
            href: "/press",
            keywords: [
                "press",
                "media",
                "kit",
                "logos",
                "boilerplate",
                "bio",
                "brand",
                "assets",
                "rss",
                "feed",
            ],
            category: "studio",
            date: deterministicDate,
        },
        ...content.products.map((p): SearchDocument => ({
            id: `product:${p.frontmatter.slug}`,
            kind: "product",
            title: p.frontmatter.name,
            subtitle: p.frontmatter.tagline,
            summary: p.frontmatter.description,
            href: `/products/${p.frontmatter.slug}`,
            keywords: [
                p.frontmatter.slug,
                p.frontmatter.category,
                p.frontmatter.lifecycleStatus,
                ...p.frontmatter.platforms,
            ],
            category: p.frontmatter.category,
        })),
        ...content.openWorks.map((w): SearchDocument => ({
            id: `open-work:${w.frontmatter.slug}`,
            kind: "open-work",
            title: w.frontmatter.name,
            subtitle: `${w.frontmatter.kind} · ${w.frontmatter.license}`,
            summary: w.frontmatter.summary,
            href: `/open-works/${w.frontmatter.slug}`,
            keywords: [w.frontmatter.slug, w.frontmatter.license, ...w.frontmatter.languages],
            category: w.frontmatter.kind,
        })),
        ...content.experiments.map((e): SearchDocument => ({
            id: `experiment:${e.frontmatter.slug}`,
            kind: "experiment",
            title: e.frontmatter.title,
            subtitle: e.frontmatter.subtitle,
            summary: e.frontmatter.summary,
            href: `/lab/${e.frontmatter.slug}`,
            keywords: [e.frontmatter.slug, e.frontmatter.runtime, ...e.frontmatter.sourceCrates],
            category: e.frontmatter.runtime,
            date: e.frontmatter.publishedAt,
        })),
        ...content.articles.map((a): SearchDocument => ({
            id: `article:${a.frontmatter.slug}`,
            kind: "article",
            title: a.frontmatter.title,
            subtitle: a.frontmatter.subtitle,
            summary: a.frontmatter.summary,
            href: `/field-notes/${a.frontmatter.slug}`,
            keywords: [a.frontmatter.slug, a.frontmatter.category, ...a.frontmatter.tags],
            category: a.frontmatter.category,
            date: a.frontmatter.publishedAt,
        })),
        ...content.releases.map((r): SearchDocument => ({
            id: `release:${r.frontmatter.slug}`,
            kind: "release",
            title: r.frontmatter.title,
            subtitle: `${r.frontmatter.version} · ${r.frontmatter.date}`,
            summary: r.frontmatter.summary,
            href: `/changelog#${r.frontmatter.slug}`,
            keywords: [r.frontmatter.version, r.frontmatter.scope, r.frontmatter.slug],
            category: r.frontmatter.scope,
            date: r.frontmatter.date,
        })),
        {
            id: "page:now",
            kind: "page",
            title: "On the Bench (Now)",
            subtitle: "Current studio focus & recently shipped work",
            summary:
                "What Matt Miller and M.F. Miller Supply Co. are actively building right now across Homeberry, Sentinel, Dispersion, and Open Works.",
            href: "/now",
            keywords: ["now", "bench", "current", "active", "status", "working on"],
            category: "studio",
            date: deterministicDate,
        },
        {
            id: "page:colophon",
            kind: "page",
            title: "Colophon — How This Site Is Built",
            subtitle: "Static export, Rust/WASM Web Workers, Command Bus & Agent-Ready Markdown",
            summary:
                "Technical colophon covering Next.js 16 static export, zero trackers, Rust/WASM labs, typography, and Accept: text/markdown content negotiation.",
            href: "/colophon",
            keywords: ["colophon", "architecture", "stack", "wasm", "markdown", "zero trackers"],
            category: "studio",
            date: deterministicDate,
        },
    ];

    writeJson(path.join(DATA_DIR, "search-index.json"), buildSearchIndex(searchDocs, generatedAt));

    // 4. RSS 2.0 and Atom 1.0 feeds (Field Notes + Releases)
    const feedItems = [
        ...content.articles.map((a) => ({
            id: `${siteUrl}/field-notes/${a.frontmatter.slug}`,
            title: a.frontmatter.title,
            link: `${siteUrl}/field-notes/${a.frontmatter.slug}`,
            summary: a.frontmatter.summary,
            date: a.frontmatter.publishedAt,
            category: `Field Notes / ${a.frontmatter.category}`,
        })),
        ...content.releases.map((r) => ({
            id: `${siteUrl}/changelog#${r.frontmatter.slug}`,
            title: `[Release ${r.frontmatter.version}] ${r.frontmatter.title}`,
            link: `${siteUrl}/changelog#${r.frontmatter.slug}`,
            summary: r.frontmatter.summary,
            date: r.frontmatter.date,
            category: `Changelog / ${r.frontmatter.scope}`,
        })),
    ].sort((a, b) => b.date.localeCompare(a.date));

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>${escapeXml(content.company.name)}</title>
        <link>${escapeXml(siteUrl)}</link>
        <description>${escapeXml(content.company.positioning)}</description>
        <language>en-us</language>
        <lastBuildDate>${new Date(generatedAt).toUTCString()}</lastBuildDate>
        <atom:link href="${escapeXml(siteUrl)}/feed.xml" rel="self" type="application/rss+xml" />
${feedItems
    .map(
        (item) => `        <item>
            <title>${escapeXml(item.title)}</title>
            <link>${escapeXml(item.link)}</link>
            <guid isPermaLink="true">${escapeXml(item.id)}</guid>
            <pubDate>${new Date(toIsoTimestamp(item.date)).toUTCString()}</pubDate>
            <category>${escapeXml(item.category)}</category>
            <description>${escapeXml(item.summary)}</description>
        </item>`,
    )
    .join("\n")}
    </channel>
</rss>
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "feed.xml"), rssXml, "utf8");

    const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
    <title>${escapeXml(content.company.name)}</title>
    <subtitle>${escapeXml(content.company.positioning)}</subtitle>
    <link href="${escapeXml(siteUrl)}/atom.xml" rel="self" />
    <link href="${escapeXml(siteUrl)}" />
    <id>${escapeXml(siteUrl)}/</id>
    <updated>${generatedAt}</updated>
    <author>
        <name>${escapeXml(content.company.founder.name)}</name>
    </author>
${feedItems
    .map(
        (item) => `    <entry>
        <title>${escapeXml(item.title)}</title>
        <link href="${escapeXml(item.link)}" />
        <id>${escapeXml(item.id)}</id>
        <updated>${toIsoTimestamp(item.date)}</updated>
        <summary>${escapeXml(item.summary)}</summary>
    </entry>`,
    )
    .join("\n")}
</feed>
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "atom.xml"), atomXml, "utf8");

    // 4b. Dedicated Field Notes RSS 2.0 (/rss.xml)
    const sortedArticles = [...content.articles].sort((a, b) =>
        b.frontmatter.publishedAt.localeCompare(a.frontmatter.publishedAt),
    );
    const latestArticleDate = getLatestDate(
        sortedArticles.map((a) => a.frontmatter.updatedAt ?? a.frontmatter.publishedAt),
    );
    const fieldNotesRssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>${escapeXml(`${content.company.name} — Field Notes`)}</title>
        <link>${escapeXml(`${siteUrl}/field-notes`)}</link>
        <description>${escapeXml(`Engineering essays, design rationales, and systems architecture notes from ${content.company.name}.`)}</description>
        <language>en-us</language>
        <lastBuildDate>${new Date(toIsoTimestamp(latestArticleDate)).toUTCString()}</lastBuildDate>
        <atom:link href="${escapeXml(siteUrl)}/rss.xml" rel="self" type="application/rss+xml" />
${sortedArticles
    .map((a) => {
        const canonical = `${siteUrl}/field-notes/${a.frontmatter.slug}`;
        const categories = Array.from(new Set([a.frontmatter.category, ...a.frontmatter.tags]));
        const categoryTags = categories
            .map((cat) => `            <category>${escapeXml(cat)}</category>`)
            .join("\n");
        return `        <item>
            <title>${escapeXml(a.frontmatter.title)}</title>
            <link>${escapeXml(canonical)}</link>
            <guid isPermaLink="true">${escapeXml(canonical)}</guid>
            <pubDate>${new Date(toIsoTimestamp(a.frontmatter.publishedAt)).toUTCString()}</pubDate>
${categoryTags}
            <description>${escapeXml(a.frontmatter.summary)}</description>
        </item>`;
    })
    .join("\n")}
    </channel>
</rss>
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "rss.xml"), fieldNotesRssXml, "utf8");

    // 4c. Dedicated Studio Changelog RSS 2.0 (/changelog/rss.xml)
    const sortedReleases = [...content.releases].sort((a, b) =>
        b.frontmatter.date.localeCompare(a.frontmatter.date),
    );
    const latestReleaseDate = getLatestDate(sortedReleases.map((r) => r.frontmatter.date));
    const changelogRssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
        <title>${escapeXml(`${content.company.name} — Changelog`)}</title>
        <link>${escapeXml(`${siteUrl}/changelog`)}</link>
        <description>${escapeXml(`Published cross-product releases, open-source specifications, and studio milestones from ${content.company.name}.`)}</description>
        <language>en-us</language>
        <lastBuildDate>${new Date(toIsoTimestamp(latestReleaseDate)).toUTCString()}</lastBuildDate>
        <atom:link href="${escapeXml(siteUrl)}/changelog/rss.xml" rel="self" type="application/rss+xml" />
${sortedReleases
    .map((r) => {
        const canonical = `${siteUrl}/changelog#${r.frontmatter.slug}`;
        const highlightsText =
            r.frontmatter.highlights.length > 0 ? ` Highlights: ${r.frontmatter.highlights.join(" • ")}` : "";
        return `        <item>
            <title>${escapeXml(`[v${r.frontmatter.version}] ${r.frontmatter.title}`)}</title>
            <link>${escapeXml(canonical)}</link>
            <guid isPermaLink="true">${escapeXml(canonical)}</guid>
            <pubDate>${new Date(toIsoTimestamp(r.frontmatter.date)).toUTCString()}</pubDate>
            <category>${escapeXml(r.frontmatter.scope)}</category>
            <description>${escapeXml(`${r.frontmatter.summary}${highlightsText}`)}</description>
        </item>`;
    })
    .join("\n")}
    </channel>
</rss>
`;
    fs.mkdirSync(path.join(PUBLIC_DIR, "changelog"), { recursive: true });
    fs.writeFileSync(path.join(PUBLIC_DIR, "changelog", "rss.xml"), changelogRssXml, "utf8");

    // 4d. JSON Feed 1.1 (/feed.json) covering Field Notes + Changelog
    const jsonFeedItems = [
        ...sortedArticles.map((a) => ({
            id: `${siteUrl}/field-notes/${a.frontmatter.slug}`,
            url: `${siteUrl}/field-notes/${a.frontmatter.slug}`,
            title: a.frontmatter.title,
            summary: a.frontmatter.summary,
            content_text: `${a.frontmatter.subtitle}\n\n${a.frontmatter.summary}`,
            date_published: toIsoTimestamp(a.frontmatter.publishedAt),
            ...(a.frontmatter.updatedAt ? { date_modified: toIsoTimestamp(a.frontmatter.updatedAt) } : {}),
            tags: Array.from(new Set(["field-notes", a.frontmatter.category, ...a.frontmatter.tags])),
            authors: [
                {
                    name: a.frontmatter.author,
                    url: content.company.founder.personalSite,
                },
            ],
        })),
        ...sortedReleases.map((r) => ({
            id: `${siteUrl}/changelog#${r.frontmatter.slug}`,
            url: `${siteUrl}/changelog#${r.frontmatter.slug}`,
            title: `[v${r.frontmatter.version}] ${r.frontmatter.title}`,
            summary: r.frontmatter.summary,
            content_text: [r.frontmatter.summary, ...r.frontmatter.highlights.map((h) => `- ${h}`)].join(
                "\n",
            ),
            date_published: toIsoTimestamp(r.frontmatter.date),
            tags: Array.from(new Set(["changelog", r.frontmatter.scope, r.frontmatter.version])),
            authors: [
                {
                    name: content.company.founder.name,
                    url: content.company.founder.personalSite,
                },
            ],
        })),
    ].sort((a, b) => b.date_published.localeCompare(a.date_published));

    writeJson(path.join(PUBLIC_DIR, "feed.json"), {
        version: "https://jsonfeed.org/version/1.1",
        title: content.company.name,
        home_page_url: `${siteUrl}/`,
        feed_url: `${siteUrl}/feed.json`,
        description: content.company.positioning,
        icon: `${siteUrl}/brand/assets/mfm-stamp-paper-1024.png`,
        favicon: `${siteUrl}/favicon.svg`,
        language: "en-US",
        authors: [
            {
                name: content.company.founder.name,
                url: content.company.founder.personalSite,
            },
        ],
        items: jsonFeedItems,
    });

    // 5. Sitemap and robots.txt
    const routes: Array<{ path: string; lastmod: string }> = [
        { path: "/", lastmod: deterministicDate },
        { path: "/products", lastmod: deterministicDate },
        { path: "/open-works", lastmod: deterministicDate },
        { path: "/lab", lastmod: deterministicDate },
        { path: "/field-notes", lastmod: deterministicDate },
        { path: "/changelog", lastmod: deterministicDate },
        { path: "/about", lastmod: deterministicDate },
        { path: "/now", lastmod: deterministicDate },
        { path: "/colophon", lastmod: deterministicDate },
        { path: "/privacy", lastmod: deterministicDate },
        { path: "/terms", lastmod: deterministicDate },
        { path: "/support", lastmod: deterministicDate },
        { path: "/press", lastmod: deterministicDate },
        { path: "/principles", lastmod: deterministicDate },
        { path: "/contact", lastmod: deterministicDate },
        ...content.products.map((p) => ({
            path: `/products/${p.frontmatter.slug}`,
            lastmod: p.frontmatter.lastVerifiedAt,
        })),
        ...content.openWorks.map((w) => ({
            path: `/open-works/${w.frontmatter.slug}`,
            lastmod: w.frontmatter.lastVerifiedAt,
        })),
        ...content.experiments.map((e) => ({
            path: `/lab/${e.frontmatter.slug}`,
            lastmod: e.frontmatter.lastVerifiedAt,
        })),
        ...content.articles.map((a) => ({
            path: `/field-notes/${a.frontmatter.slug}`,
            lastmod: a.frontmatter.updatedAt ?? a.frontmatter.publishedAt,
        })),
    ];

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
    .map(
        (route) => `    <url>
        <loc>${escapeXml(`${siteUrl}${route.path === "/" ? "" : route.path}`)}</loc>
        <lastmod>${route.lastmod}</lastmod>
    </url>`,
    )
    .join("\n")}
</urlset>
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf8");

    const robotsTxt = `User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf8");

    // 6. Agent-ready Markdown twins, llms.txt, llms-full.txt, and .well-known discovery manifests
    const llmsTxt = `# ${content.company.name}

> ${content.company.positioning} ${content.company.tagline} Based in ${content.company.location.display}.
> Content-Signal: search=yes, ai-input=yes, ai-train=no
> Tip: Request any page with \`Accept: text/markdown\` (or append \`.md\`) for clean Markdown, or fetch [llms-full.txt](${siteUrl}/llms-full.txt) for the complete studio compendium.

## Products
${content.products.map((p) => `- [${p.frontmatter.name}](${siteUrl}/products/${p.frontmatter.slug}): ${p.frontmatter.tagline} (${p.frontmatter.lifecycleStatus})`).join("\n")}

## Open Works
${content.openWorks.map((w) => `- [${w.frontmatter.name}](${siteUrl}/open-works/${w.frontmatter.slug}): ${w.frontmatter.summary} (${w.frontmatter.license})`).join("\n")}

## Interactive Lab
${content.experiments.map((e) => `- [${e.frontmatter.title}](${siteUrl}/lab/${e.frontmatter.slug}): ${e.frontmatter.subtitle}`).join("\n")}

## Field Notes
${content.articles.map((a) => `- [${a.frontmatter.title}](${siteUrl}/field-notes/${a.frontmatter.slug}): ${a.frontmatter.summary}`).join("\n")}

## Studio Pages
- [On the Bench (/now)](${siteUrl}/now): What we are actively building right now
- [Colophon (/colophon)](${siteUrl}/colophon): How this site is built — static export, Rust/WASM, Command Bus, zero trackers
- [About](${siteUrl}/about): Studio background and founder Matt Miller
- [Operating Principles](${siteUrl}/principles): Six engineering constraints
- [Changelog](${siteUrl}/changelog): Published cross-product releases
- [Contact](${siteUrl}/contact): Direct correspondence form and email
- [Support](${siteUrl}/support): Product support, issue trackers, service status, and security disclosure
- [Press & Media Kit](${siteUrl}/press): Studio fact sheet, official boilerplate, founder bio, downloadable logos, and tracker-free feeds
- [Privacy Policy](${siteUrl}/privacy): Zero trackers, local-only preferences, minimal contact storage
- [Terms of Service](${siteUrl}/terms): Website terms, open-source licenses, and studio marks

## Agent Discovery & Machine-Readable Manifests
- [Complete Markdown Compendium (llms-full.txt)](${siteUrl}/llms-full.txt)
- [API Catalog (RFC 9727)](${siteUrl}/.well-known/api-catalog)
- [Agent Skills Index](${siteUrl}/.well-known/agent-skills/index.json)
- [Company Metadata](${siteUrl}/data/company.json)
- [Products Registry](${siteUrl}/data/products.json)
- [Open Works Registry](${siteUrl}/data/open-works.json)
- [Experiments Registry](${siteUrl}/data/experiments.json)
- [Releases Feed](${siteUrl}/data/releases.json)
- [Command Capabilities](${siteUrl}/data/capabilities.json)
- [Field Notes RSS 2.0 Feed](${siteUrl}/rss.xml)
- [Changelog RSS 2.0 Feed](${siteUrl}/changelog/rss.xml)
- [JSON Feed 1.1](${siteUrl}/feed.json)
- [Combined RSS Feed](${siteUrl}/feed.xml)
- [Atom Feed](${siteUrl}/atom.xml)
`;
    fs.writeFileSync(path.join(PUBLIC_DIR, "llms.txt"), llmsTxt, "utf8");

    const agentStats = generateAgentArtifacts(content, PUBLIC_DIR, siteUrl, generatedAt);

    // 7. Build-time editorial Open Graph social preview PNGs (1200x630)
    const ogCount = await generateOpenGraphImages(content, PUBLIC_DIR, siteUrl);

    console.log(
        `Generated deterministic public manifests, search index (${searchDocs.length} records), ${ogCount} Open Graph PNG cards, ${agentStats.markdownPages} Markdown twins, ${agentStats.wellKnownFiles} .well-known discovery files, feeds, sitemap, robots.txt, llms.txt, and llms-full.txt.`,
    );
    return 0;
}

function cmdAudit(): number {
    const content = loadStudioContent({ contentDir: CONTENT_DIR, includeDrafts: false });
    const validPaths = new Set<string>([
        "/",
        "/products",
        "/open-works",
        "/lab",
        "/field-notes",
        "/changelog",
        "/about",
        "/now",
        "/colophon",
        "/principles",
        "/contact",
        "/support",
        "/press",
        "/privacy",
        "/terms",
        "/brand",
        "/brand.txt",
        "/preferences.txt",
        "/rss.xml",
        "/changelog/rss.xml",
        "/feed.json",
        "/feed.xml",
        "/atom.xml",
        "/sitemap.xml",
        "/llms.txt",
        "/llms-full.txt",
        "/.well-known/api-catalog",
        "/.well-known/agent-skills/index.json",
        "/.well-known/security.txt",
        "/data/company.json",
        "/data/products.json",
        "/data/open-works.json",
        "/data/experiments.json",
        "/data/releases.json",
        "/data/capabilities.json",
        "/data/search-index.json",
        ...content.products.map((p) => `/products/${p.frontmatter.slug}`),
        ...content.openWorks.map((w) => `/open-works/${w.frontmatter.slug}`),
        ...content.experiments.map((e) => `/lab/${e.frontmatter.slug}`),
        ...content.articles.map((a) => `/field-notes/${a.frontmatter.slug}`),
    ]);

    const errors: string[] = [];
    const allDocs = [
        ...content.products,
        ...content.openWorks,
        ...content.experiments,
        ...content.articles,
        ...content.releases,
    ];

    const linkRegex = /\]\((\/[^)#?\s]+)/g;
    for (const doc of allDocs) {
        for (const match of doc.rawBody.matchAll(linkRegex)) {
            const href = match[1];
            if (href && !validPaths.has(href)) {
                errors.push(`Broken internal link "${href}" in ${doc.sourcePath}`);
            }
        }
    }

    const requiredAssets = [
        path.join(PUBLIC_DIR, "wasm", "studio_wasm.js"),
        path.join(PUBLIC_DIR, "wasm", "studio_wasm_bg.wasm"),
        path.join(PUBLIC_DIR, "favicon.svg"),
        path.join(PUBLIC_DIR, "_headers"),
        path.join(PUBLIC_DIR, ".well-known", "security.txt"),
    ];
    for (const asset of requiredAssets) {
        if (!fs.existsSync(asset)) {
            errors.push(`Missing required static asset: ${asset}`);
        }
    }

    if (errors.length > 0) {
        for (const err of errors) {
            console.error(`[AUDIT ERROR] ${err}`);
        }
        return 1;
    }

    console.log(
        `Audit passed: verified internal links across ${allDocs.length} documents and ${requiredAssets.length} static assets.`,
    );
    return 0;
}

function parseFlag(args: string[], flag: string): string | undefined {
    const idx = args.indexOf(flag);
    if (idx === -1) {
        return undefined;
    }
    return args[idx + 1];
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function todayIso(): string {
    return new Date().toISOString().slice(0, 10);
}

function cmdScaffold(kind: "article" | "release" | "product" | "experiment", args: string[]): number {
    const title = parseFlag(args, "--title");
    if (!title) {
        console.error(`Usage: pnpm content:new-${kind} --title "Your Title" [--slug custom-slug]`);
        return 1;
    }
    const slug = parseFlag(args, "--slug") || slugify(title);
    const date = todayIso();

    if (kind === "article") {
        const target = path.join(CONTENT_DIR, "articles", `${slug}.md`);
        if (fs.existsSync(target)) {
            console.error(`File already exists: ${target}`);
            return 1;
        }
        fs.writeFileSync(
            target,
            `---
id: "${slug}"
slug: "${slug}"
title: "${title}"
subtitle: "Concise editorial subtitle."
summary: "One-sentence factual summary of this Field Note."
status: "draft"
category: "engineering"
tags:
  - "engineering"
author: "Matt Miller"
publishedAt: "${date}"
relatedProducts: []
relatedOpenWorks: []
relatedExperiments: []
featured: false
---

## Opening Thesis

Write the core argument clearly. Keep status as "draft" until human editorial review approves publication.
`,
            "utf8",
        );
        console.log(`Created draft article: ${target}`);
        return 0;
    }

    if (kind === "release") {
        const version = parseFlag(args, "--version") || "0.1.0";
        const target = path.join(CONTENT_DIR, "releases", `${date}-${slug}.md`);
        if (fs.existsSync(target)) {
            console.error(`File already exists: ${target}`);
            return 1;
        }
        fs.writeFileSync(
            target,
            `---
id: "release-${date}-${slug}"
slug: "${slug}"
title: "${title}"
summary: "Factual release summary."
status: "draft"
version: "${version}"
date: "${date}"
scope: "studio"
highlights:
  - "Describe a verified, shipped change."
---

Explain what changed, why it matters, and how it was verified.
`,
            "utf8",
        );
        console.log(`Created draft release: ${target}`);
        return 0;
    }

    if (kind === "product") {
        const target = path.join(CONTENT_DIR, "products", `${slug}.md`);
        if (fs.existsSync(target)) {
            console.error(`File already exists: ${target}`);
            return 1;
        }
        fs.writeFileSync(
            target,
            `---
id: "${slug}"
slug: "${slug}"
name: "${title}"
tagline: "Concise product positioning."
description: "Accurate description of the product."
category: "developer-tools"
lifecycleStatus: "active-development"
lifecycleNote: "Describe honest current maturity."
status: "draft"
featuredOrder: 10
accentTheme: "homeberry"
platforms:
  - "macOS"
audience: "Intended audience."
problemStatement: "Concrete problem solved."
engineeringSummary: "Architectural approach."
publicRepositories: []
features:
  - title: "Core capability"
    summary: "What it enables."
assetSlots: []
relatedArticles: []
relatedExperiments: []
relatedOpenWorks: []
licensing: "Specify clear licensing boundary."
lastVerifiedAt: "${date}"
---

## Overview

Document the product accurately without fabricated traction or unbuilt features.
`,
            "utf8",
        );
        console.log(`Created draft product: ${target}`);
        return 0;
    }

    const target = path.join(CONTENT_DIR, "experiments", `${slug}.md`);
    if (fs.existsSync(target)) {
        console.error(`File already exists: ${target}`);
        return 1;
    }
    fs.writeFileSync(
        target,
        `---
id: "${slug}"
slug: "${slug}"
title: "${title}"
subtitle: "Interactive computational demonstration."
summary: "Short summary of what visitors can manipulate and observe."
status: "draft"
runtime: "rust-wasm"
demoKey: "shot-dispersion-explorer"
featured: false
relatedOpenWorks: []
relatedArticles: []
modelDisclaimer: "Clearly distinguish illustrative lab behavior from production software."
sourceCrates:
  - "studio-math"
publishedAt: "${date}"
lastVerifiedAt: "${date}"
---

## Methodology

Document the mathematical or systems model behind this demonstration.
`,
        "utf8",
    );
    console.log(`Created draft experiment: ${target}`);
    return 0;
}

async function main(): Promise<number> {
    const [command, ...rest] = process.argv.slice(2);

    switch (command) {
        case "validate":
            return cmdValidate();
        case "build":
            return await cmdBuild();
        case "audit":
            return cmdAudit();
        case "new-article":
            return cmdScaffold("article", rest);
        case "new-release":
            return cmdScaffold("release", rest);
        case "new-product":
            return cmdScaffold("product", rest);
        case "new-experiment":
            return cmdScaffold("experiment", rest);
        default:
            console.error(
                "Unknown content command. Supported: validate, build, audit, new-article, new-release, new-product, new-experiment",
            );
            return 1;
    }
}

void main()
    .then((code) => process.exit(code))
    .catch((err) => {
        console.error(err);
        process.exit(1);
    });
