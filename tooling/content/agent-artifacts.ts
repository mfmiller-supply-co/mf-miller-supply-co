import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { StudioContentRegistry } from "@studio/content";

function yamlString(value: string): string {
    return JSON.stringify(value);
}

function writeText(filePath: string, body: string): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${body.trimEnd()}\n`, "utf8");
}

function writeJson(filePath: string, data: unknown): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${JSON.stringify(data, null, 4)}\n`, "utf8");
}

function renderMarkdownDoc(meta: {
    title: string;
    description: string;
    url: string;
    updated: string;
    body: string;
}): string {
    return `---
title: ${yamlString(meta.title)}
description: ${yamlString(meta.description)}
url: ${yamlString(meta.url)}
updated: ${yamlString(meta.updated)}
---

${meta.body.trim()}
`;
}

export function generateAgentArtifacts(
    content: StudioContentRegistry,
    publicDir: string,
    siteUrl: string,
    generatedAt: string,
): { markdownPages: number; wellKnownFiles: number } {
    const mdDir = path.join(publicDir, "md");
    const wellKnownDir = path.join(publicDir, ".well-known");
    const updatedDate = generatedAt.slice(0, 10);

    // Clean md/ directory so removed or draft pages can never linger
    fs.rmSync(mdDir, { recursive: true, force: true });
    fs.mkdirSync(mdDir, { recursive: true });

    let markdownPages = 0;
    const emitPage = (relPath: string, meta: Parameters<typeof renderMarkdownDoc>[0]) => {
        writeText(path.join(mdDir, relPath), renderMarkdownDoc(meta));
        markdownPages += 1;
    };

    const { company } = content;
    const studioGithubUrl = company.links.find((l) => l.label === "GitHub")?.url ?? company.founder.githubUrl;

    // 1. Homepage (/md/index.md)
    emitPage("index.md", {
        title: `${company.name} — ${company.tagline}`,
        description: company.positioning,
        url: `${siteUrl}/`,
        updated: updatedDate,
        body: `# ${company.name}

> ${company.tagline}

${company.positioning} Founded and operated by ${company.founder.name} (${company.founder.handle}) in ${company.location.display}.

## Products
${content.products
    .map(
        (p) =>
            `- **[${p.frontmatter.name}](${siteUrl}/products/${p.frontmatter.slug})** (\`${p.frontmatter.lifecycleStatus}\`) — ${p.frontmatter.tagline} ${p.frontmatter.description}`,
    )
    .join("\n")}

## Open Works
${content.openWorks
    .map(
        (w) =>
            `- **[${w.frontmatter.name}](${siteUrl}/open-works/${w.frontmatter.slug})** (\`${w.frontmatter.license}\`) — ${w.frontmatter.summary}`,
    )
    .join("\n")}

## Interactive Lab (Rust / WebAssembly)
${content.experiments
    .map(
        (e) =>
            `- **[${e.frontmatter.title}](${siteUrl}/lab/${e.frontmatter.slug})** — ${e.frontmatter.subtitle}`,
    )
    .join("\n")}

## Field Notes
${content.articles
    .map(
        (a) =>
            `- **[${a.frontmatter.title}](${siteUrl}/field-notes/${a.frontmatter.slug})** (${a.frontmatter.publishedAt}) — ${a.frontmatter.summary}`,
    )
    .join("\n")}

## Contact & Feeds
- Direct Email: \`${company.contactEmail}\`
- Correspondence Form: ${siteUrl}/contact
- Product Support: ${siteUrl}/support
- Security Disclosure (RFC 9116): ${siteUrl}/.well-known/security.txt
- GitHub: ${studioGithubUrl}
- Full LLM Compendium: ${siteUrl}/llms-full.txt
- API Catalog (RFC 9727): ${siteUrl}/.well-known/api-catalog
`,
    });

    // 2. Products index + detail pages
    emitPage("products.md", {
        title: `Products · ${company.name}`,
        description: `Independent software built by ${company.name}.`,
        url: `${siteUrl}/products`,
        updated: updatedDate,
        body: `# Products

Independent software built by ${company.name}. Each product keeps its own name, identity, and engineering model.

${content.products
    .map((p) => {
        const links = [
            `Dossier: ${siteUrl}/products/${p.frontmatter.slug}`,
            p.frontmatter.website ? `Website: ${p.frontmatter.website}` : null,
            ...p.frontmatter.publicRepositories.map((r) => `Repo (${r.label}): ${r.url}`),
        ]
            .filter(Boolean)
            .join("\n- ");
        return `## ${p.frontmatter.name} — ${p.frontmatter.tagline}

- Status: \`${p.frontmatter.lifecycleStatus}\` — ${p.frontmatter.lifecycleNote}
- Platforms: ${p.frontmatter.platforms.join(", ")}
- Licensing: ${p.frontmatter.licensing}
- ${links}

${p.frontmatter.description}`;
    })
    .join("\n\n")}
`,
    });

    for (const p of content.products) {
        const fm = p.frontmatter;
        const repoLines = fm.publicRepositories.map((r) => `- ${r.label}: ${r.url}`).join("\n");
        emitPage(path.join("products", `${fm.slug}.md`), {
            title: `${fm.name} — ${fm.tagline}`,
            description: fm.description,
            url: `${siteUrl}/products/${fm.slug}`,
            updated: fm.lastVerifiedAt,
            body: `# ${fm.name}

> ${fm.tagline}

${fm.description}

## Specifications
- **Status:** ${fm.lifecycleStatus} — ${fm.lifecycleNote}
- **Platforms:** ${fm.platforms.join(" · ")}
- **Licensing:** ${fm.licensing}
${fm.website ? `- **Website:** ${fm.website}` : ""}
${fm.documentationUrl ? `- **Documentation:** ${fm.documentationUrl}` : ""}
${repoLines ? `\n### Public Repositories\n${repoLines}` : ""}

## Problem
${fm.problemStatement}

## Audience
${fm.audience}

## Engineering
${fm.engineeringSummary}

## Capabilities
${fm.features.map((f) => `- **${f.title}:** ${f.summary}`).join("\n")}

---

${p.rawBody.trim()}
`,
        });
    }

    // 3. Open Works index + detail pages
    emitPage("open-works.md", {
        title: `Open Works · ${company.name}`,
        description: "Open-source libraries, self-hosted hubs, protocols, and specifications.",
        url: `${siteUrl}/open-works`,
        updated: updatedDate,
        body: `# Open Works

Open-source libraries, self-hosted hubs, protocols, and specifications published by ${company.name}.

${content.openWorks
    .map(
        (w) => `## ${w.frontmatter.name}

- Kind: \`${w.frontmatter.kind}\` · License: \`${w.frontmatter.license}\` · Status: \`${w.frontmatter.lifecycleStatus}\`
- Languages: ${w.frontmatter.languages.join(", ")}
- Repository: ${w.frontmatter.repositoryUrl}
- Details: ${siteUrl}/open-works/${w.frontmatter.slug}

${w.frontmatter.summary}`,
    )
    .join("\n\n")}
`,
    });

    for (const w of content.openWorks) {
        const fm = w.frontmatter;
        emitPage(path.join("open-works", `${fm.slug}.md`), {
            title: `${fm.name} · Open Works`,
            description: fm.summary,
            url: `${siteUrl}/open-works/${fm.slug}`,
            updated: fm.lastVerifiedAt,
            body: `# ${fm.name}

${fm.summary}

- **Kind:** ${fm.kind}
- **License:** ${fm.license}
- **Status:** ${fm.lifecycleStatus}
- **Languages:** ${fm.languages.join(", ")}
- **Repository:** ${fm.repositoryUrl}
${fm.parentProduct ? `- **Related Product:** ${siteUrl}/products/${fm.parentProduct}` : ""}

---

${w.rawBody.trim()}
`,
        });
    }

    // 4. Interactive Lab index + detail pages
    emitPage("lab.md", {
        title: `Interactive Lab · ${company.name}`,
        description: "Real Rust and WebAssembly demonstrations executing client-side in Web Workers.",
        url: `${siteUrl}/lab`,
        updated: updatedDate,
        body: `# Interactive Lab

Live Rust and WebAssembly computational demonstrations executing inside browser Web Workers with zero server telemetry.

${content.experiments
    .map(
        (e) => `## ${e.frontmatter.title}

> ${e.frontmatter.subtitle}

- URL: ${siteUrl}/lab/${e.frontmatter.slug}
- Runtime: \`${e.frontmatter.runtime}\`
- Source Crates: ${e.frontmatter.sourceCrates.join(", ")}

${e.frontmatter.summary}`,
    )
    .join("\n\n")}
`,
    });

    for (const e of content.experiments) {
        const fm = e.frontmatter;
        emitPage(path.join("lab", `${fm.slug}.md`), {
            title: `${fm.title} · Interactive Lab`,
            description: fm.summary,
            url: `${siteUrl}/lab/${fm.slug}`,
            updated: fm.lastVerifiedAt,
            body: `# ${fm.title}

> ${fm.subtitle}

${fm.summary}

- **Runtime:** ${fm.runtime}
- **Source Crates:** ${fm.sourceCrates.join(", ")}
${fm.relatedProduct ? `- **Related Product:** ${siteUrl}/products/${fm.relatedProduct}` : ""}

---

${e.rawBody.trim()}
`,
        });
    }

    // 5. Field Notes index + published articles only
    emitPage("field-notes.md", {
        title: `Field Notes · ${company.name}`,
        description: "Engineering essays, design rationales, and systems architecture notes.",
        url: `${siteUrl}/field-notes`,
        updated: updatedDate,
        body: `# Field Notes

Engineering essays and technical architecture notes from ${company.name}.

${content.articles
    .map(
        (a) => `## ${a.frontmatter.title}

- Published: ${a.frontmatter.publishedAt} · Category: \`${a.frontmatter.category}\` · Reading time: ${a.readingTimeMinutes} min
- URL: ${siteUrl}/field-notes/${a.frontmatter.slug}
- Tags: ${a.frontmatter.tags.join(", ")}

${a.frontmatter.summary}`,
    )
    .join("\n\n")}
`,
    });

    for (const a of content.articles) {
        const fm = a.frontmatter;
        emitPage(path.join("field-notes", `${fm.slug}.md`), {
            title: fm.title,
            description: fm.summary,
            url: `${siteUrl}/field-notes/${fm.slug}`,
            updated: fm.updatedAt ?? fm.publishedAt,
            body: `# ${fm.title}

> ${fm.subtitle}

- **Author:** ${company.founder.name}
- **Published:** ${fm.publishedAt}${fm.updatedAt ? ` (Updated ${fm.updatedAt})` : ""}
- **Category:** ${fm.category}
- **Tags:** ${fm.tags.join(", ")}

---

${a.rawBody.trim()}
`,
        });
    }

    // 6. Changelog, About, Principles, Contact
    emitPage("changelog.md", {
        title: `Changelog · ${company.name}`,
        description: "Published releases, open-source specifications, and studio milestones.",
        url: `${siteUrl}/changelog`,
        updated: updatedDate,
        body: `# Changelog

${content.releases
    .map(
        (r) => `## ${r.frontmatter.title} (${r.frontmatter.version} · ${r.frontmatter.date})

${r.frontmatter.summary}

${r.frontmatter.highlights.map((h) => `- ${h}`).join("\n")}

${r.rawBody.trim()}`,
    )
    .join("\n\n---\n\n")}
`,
    });

    emitPage("about.md", {
        title: `About · ${company.name}`,
        description: company.positioning,
        url: `${siteUrl}/about`,
        updated: company.lastVerifiedAt,
        body: `# About ${company.name}

${company.positioning} ${company.secondaryPositioning}

- **Founder:** ${company.founder.name} (\`@${company.founder.handle}\`), ${company.founder.role}
- **Location:** ${company.location.display}
- **Established:** ${company.establishedYear}
- **Direct Email:** \`${company.contactEmail}\`
- **Studio GitHub:** ${studioGithubUrl}
- **Founder GitHub:** ${company.founder.githubUrl}
- **Personal Site:** ${company.founder.personalSite}

${company.founder.summary}
`,
    });

    emitPage("principles.md", {
        title: `Operating Principles · ${company.name}`,
        description: "How M.F. Miller Supply Co. designs, builds, and operates software.",
        url: `${siteUrl}/principles`,
        updated: updatedDate,
        body: `# Operating Principles

1. **Privacy and Trust by Default** — Local-first storage, encrypted sync, zero tracking pixels, zero third-party cookies, and zero mandatory user accounts.
2. **Distribute When Necessary** — Keep state local first; only introduce servers or relays where cross-device synchronization genuinely benefits the user.
3. **Open Source What We Can** — Publish core math libraries, sync protocols, self-hosted hubs, and specifications under permissive licenses (MIT / Apache-2.0).
4. **Exhaust Native Solutions** — Build with Swift, Rust, WebAssembly, and platform-native primitives before reaching for heavy cross-platform abstractions.
5. **Build With Leverage** — One canonical command architecture, deterministic builds, and strict automated verification across Rust and TypeScript.
6. **Build to Endure** — Calm, timeless tools designed to outlast hype cycles and serve real households and builders for years.
`,
    });

    emitPage("contact.md", {
        title: `Contact · ${company.name}`,
        description: `Reach ${company.founder.name} and ${company.name} directly.`,
        url: `${siteUrl}/contact`,
        updated: company.lastVerifiedAt,
        body: `# Contact ${company.name}

Messages go directly to ${company.founder.name} in ${company.location.display}.

- **Direct Email:** \`${company.contactEmail}\`
- **Web Form:** ${siteUrl}/contact
- **Beta Requests:** ${siteUrl}/contact?topic=homeberry&intent=beta · ${siteUrl}/contact?topic=dispersion&intent=beta
- **Verified Links:**
${company.links.map((l) => `  - ${l.label}: ${l.url}`).join("\n")}
`,
    });

    const statusUrl =
        company.links.find((l) => l.label === "Status")?.url ?? "https://status.mfmillersupplyco.com";

    emitPage("support.md", {
        title: `Support · ${company.name}`,
        description:
            "Direct product support for Homeberry, Dispersion, Sentinel, and M.F. Miller Supply Co. open works—plus live service status, response cadence, and security disclosure.",
        url: `${siteUrl}/support`,
        updated: updatedDate,
        body: `# Product Support

Direct help from ${company.founder.name} at ${company.legalDisplayName} (${company.location.display}). No automated ticket portals, chatbots, or tracking telemetry.

## Direct Support & Live Service Health
- **Direct Email:** \`${company.contactEmail}\`
- **Correspondence Form:** ${siteUrl}/contact
- **Live Service Status:** ${statusUrl}

## Support by Product
- **Homeberry** (iPhone, iPad, Mac, Self-Hosted Hub, Optional Cloud Hub): Email \`${company.contactEmail}\` or use ${siteUrl}/contact?topic=homeberry for App Store, iCloud Sync, Family Upgrade, and Hub questions. Open-source component issues: https://github.com/homeberry-app/homeberry-sync/issues · https://github.com/homeberry-app/homeberry-hub/issues · https://github.com/homeberry-app/homeberry-relay/issues
- **Dispersion** (iPhone, iPad, Apple Watch): Email \`${company.contactEmail}\` or use ${siteUrl}/contact?topic=dispersion for on-course GPS, Watch sync, and calibration support. Open-source issues: https://github.com/dispersion-app/dispersion-math/issues · https://github.com/dispersion-app/course-atlas-spec/issues
- **Sentinel** (Self-Hosted Apache-2.0): File public issues on https://github.com/mfmiller-supply-co/sentinel/issues, https://github.com/mfmiller-supply-co/sentinel-studio/issues, or https://github.com/mfmiller-supply-co/sentinel-weather-station/issues
- **Open Works:** Browse ${siteUrl}/open-works or ${studioGithubUrl} for public MIT and Apache-2.0 repository issue trackers.

## Response Cadence & Privacy Pledge
- **Response Cadence:** Typically within 1–2 business days (Eastern Time), prioritizing security disclosures, data-integrity bugs, and App Store purchase issues first.
- **Privacy Pledge:** We never collect background analytics or tracking telemetry, and we will never ask for your passwords, Apple Account credentials, Homeberry private recovery or sync keys, or encryption passphrases.

## Security Vulnerability Reporting
Please report suspected security vulnerabilities privately to \`${company.contactEmail}\` rather than opening a public GitHub issue. Machine-readable RFC 9116 disclosure metadata is published at ${siteUrl}/.well-known/security.txt.
`,
    });

    emitPage("privacy.md", {
        title: `Privacy Policy · ${company.name}`,
        description:
            "Plain-English privacy disclosure for mfmillersupplyco.com: zero analytics, zero third-party cookies, local-only preferences, and minimal contact-form storage.",
        url: `${siteUrl}/privacy`,
        updated: updatedDate,
        body: `# Privacy Policy

Effective: December 15, 2026 · ${company.legalDisplayName} (${company.location.display})

- **Zero Trackers & Zero Third-Party Cookies:** \`mfmillersupplyco.com\` runs no analytics scripts, advertising pixels, or third-party cookies. Fonts are self-hosted and Rust/WASM lab demos run locally in your browser.
- **Browser Preferences:** Theme, reading width, font scale, 1897 Catalog edition, shortcut overrides, and bookmarks are stored only in your browser's \`localStorage\`.
- **Contact Form & Article Reactions (\`/api/contact\`, \`/api/reactions\`):** Contact submissions store only the name, email, topic, and message you submit plus a one-way cryptographic IP hash for rate-limiting, validated by Cloudflare Turnstile and delivered via Cloudflare Email Sending. Article reactions store only aggregate counts per slug and a salted one-way IP hash for toggle/abuse prevention—with zero cookies, zero accounts, and zero raw IPs. Never sold or shared.
- **Product Policies:** Homeberry (\`https://homeberry.app/privacy\`), Dispersion (\`https://dispersion.mfmillersupplyco.com/privacy\`), and self-hosted open-source tools (Sentinel) maintain dedicated product privacy practices.
- **Deletion Requests:** Email \`${company.contactEmail}\` or \`privacy@mfmillersupplyco.com\` to request access or deletion of any submitted correspondence.
`,
    });

    emitPage("terms.md", {
        title: `Terms of Service · ${company.name}`,
        description:
            "Plain-English Terms of Service governing mfmillersupplyco.com, interactive demonstrations, open-source repositories, and studio trademarks.",
        url: `${siteUrl}/terms`,
        updated: updatedDate,
        body: `# Terms of Service

Effective: December 15, 2026 · ${company.legalDisplayName} (${company.location.display})

- **Scope:** Governs use of \`mfmillersupplyco.com\`, Field Notes, interactive Rust/WASM demos, machine-readable endpoints, and \`/api/contact\`.
- **Open-Source Licenses:** Published repositories remain governed by their respective MIT or Apache-2.0 licenses.
- **Intellectual Property:** Studio name, crest, product marks (Homeberry, Dispersion, Sentinel), and original editorial content remain the property of ${company.legalDisplayName.replace(/\.$/, "")}.
- **Acceptable Use & Automated Agents:** Public Markdown twins and JSON manifests may be accessed under our published \`Content-Signal\` policy (\`search=yes, ai-input=yes, ai-train=no\`). Do not abuse or flood \`/api/contact\`.
- **Disclaimer & Governing Law:** Provided "as is" without warranty; governed by the laws of the Commonwealth of Pennsylvania. Contact: \`${company.contactEmail}\`.
`,
    });

    emitPage("now.md", {
        title: `Now (On the Bench) · ${company.name}`,
        description: `What ${company.founder.name} and ${company.name} are actively building right now.`,
        url: `${siteUrl}/now`,
        updated: updatedDate,
        body: `# On the Bench (Now)

A dated snapshot of active work at ${company.name} in ${company.location.display}.

## Active Focus
- **Homeberry (Build 242):** Polishing encrypted iCloud Shared Sync, optional zero-knowledge Cloud Hub, Family Map & Apple Maps Co-Pilot, and single-executable native Hub installers ahead of wider release.
- **Sentinel (v0.4.0 + Apache-2.0 Ecosystem):** All three repositories (\`sentinel\`, \`sentinel-studio\`, and \`sentinel-weather-station\`) are now public under Apache-2.0, paired with the zero-PII Alder Ridge House \`.stwin\` v1.2.0 local demo sandbox.
- **Dispersion:** Iterating on native iOS & Apple Watch caddie workflows built on MIT-licensed \`dispersion-math\` and Open Course Atlas v2 specifications.
- **Open Works & Field Notes:** Maintaining our ${content.openWorks.length} public repositories (including \`sentinel\`, \`sentinel-studio\`, \`sentinel-weather-station\`, \`faro\`, and \`prism\`) and writing systems engineering notes.

## Recently Shipped
${content.releases
    .slice(0, 3)
    .map(
        (r) =>
            `- **${r.frontmatter.title}** (\`${r.frontmatter.version}\` · ${r.frontmatter.date}) — ${r.frontmatter.summary}`,
    )
    .join("\n")}
`,
    });

    emitPage("colophon.md", {
        title: `Colophon · ${company.name}`,
        description:
            "How mfmillersupplyco.com is engineered: static export, Rust/WASM, Command Bus, zero trackers, and Agent-Ready Markdown.",
        url: `${siteUrl}/colophon`,
        updated: updatedDate,
        body: `# Colophon — How ${company.name} Is Built

- **Static Export & Edge:** Next.js 16 static HTML export hosted on Cloudflare Pages; zero trackers, zero cookies, zero analytics pixels. Direct contact runs via Cloudflare Pages Functions + Turnstile + D1 + Cloudflare Email Sending.
- **Rust / WebAssembly Lab:** Four Rust 2024 crates (\`studio-math\`, \`studio-geometry\`, \`studio-demos\`, \`studio-wasm\`) compiled via \`wasm-bindgen\` + \`wasm-opt\` and run off-thread in a Web Worker.
- **Canonical Command Bus:** One React-free \`@studio/commands\` registry powering header buttons, \`⌘K\`, keyboard shortcuts, and \`/data/capabilities.json\`.
- **Agent-Ready Markdown:** Zero-cost Cloudflare middleware serves deterministic \`/md/*\` twins on \`Accept: text/markdown\`, paired with \`/llms.txt\`, \`/llms-full.txt\`, \`/.well-known/api-catalog\`, and \`/.well-known/agent-skills/index.json\`.
- **Typography & Source:** Self-hosted variable Geist, Geist Mono, and Newsreader; public source at https://github.com/mfmiller-supply-co/mf-miller-supply-co.
`,
    });

    // 7. /llms-full.txt — single-file complete studio compendium
    const llmsFull = `# ${company.name} — Complete Site Compendium

> ${company.positioning} ${company.tagline}
> Canonical URL: ${siteUrl}
> Content-Signal: search=yes, ai-input=yes, ai-train=no
> Generated: ${generatedAt}

---

## Studio Overview
- Name: ${company.name}
- Founder: ${company.founder.name} (@${company.founder.handle}) — ${company.founder.role}
- Location: ${company.location.display}
- Contact: ${company.contactEmail} · ${siteUrl}/contact
- Studio GitHub: ${studioGithubUrl}
- Founder GitHub: ${company.founder.githubUrl}
- Personal Site: ${company.founder.personalSite}

${company.founder.summary}

---

## Products
${content.products
    .map(
        (p) => `### ${p.frontmatter.name} (${p.frontmatter.lifecycleStatus})
URL: ${siteUrl}/products/${p.frontmatter.slug}
${p.frontmatter.website ? `Website: ${p.frontmatter.website}\n` : ""}${p.frontmatter.publicRepositories.map((r) => `Repo: ${r.label} — ${r.url}`).join("\n")}
Platforms: ${p.frontmatter.platforms.join(", ")}
Licensing: ${p.frontmatter.licensing}

${p.frontmatter.description}

${p.frontmatter.features.map((f) => `- **${f.title}:** ${f.summary}`).join("\n")}

${p.rawBody.trim()}`,
    )
    .join("\n\n---\n\n")}

---

## Open Works
${content.openWorks
    .map(
        (w) => `### ${w.frontmatter.name} (${w.frontmatter.license})
URL: ${siteUrl}/open-works/${w.frontmatter.slug}
Repository: ${w.frontmatter.repositoryUrl}
Languages: ${w.frontmatter.languages.join(", ")}

${w.frontmatter.summary}

${w.rawBody.trim()}`,
    )
    .join("\n\n---\n\n")}

---

## Interactive Lab (Rust / WebAssembly)
${content.experiments
    .map(
        (e) => `### ${e.frontmatter.title}
URL: ${siteUrl}/lab/${e.frontmatter.slug}
Runtime: ${e.frontmatter.runtime} · Crates: ${e.frontmatter.sourceCrates.join(", ")}

${e.frontmatter.summary}

${e.rawBody.trim()}`,
    )
    .join("\n\n---\n\n")}

---

## Field Notes
${content.articles
    .map(
        (a) => `### ${a.frontmatter.title} (${a.frontmatter.publishedAt})
URL: ${siteUrl}/field-notes/${a.frontmatter.slug}
Category: ${a.frontmatter.category} · Tags: ${a.frontmatter.tags.join(", ")}

${a.frontmatter.summary}

${a.rawBody.trim()}`,
    )
    .join("\n\n---\n\n")}

---

## Releases & Changelog
${content.releases
    .map(
        (r) => `### ${r.frontmatter.title} (${r.frontmatter.version} · ${r.frontmatter.date})
${r.frontmatter.summary}
${r.frontmatter.highlights.map((h) => `- ${h}`).join("\n")}`,
    )
    .join("\n\n")}
`;
    writeText(path.join(publicDir, "llms-full.txt"), llmsFull);

    // 8. /.well-known/api-catalog (RFC 9727 application/linkset+json)
    const apiCatalog = {
        linkset: [
            {
                anchor: `${siteUrl}/data/`,
                "service-desc": [
                    {
                        href: `${siteUrl}/data/capabilities.json`,
                        type: "application/json",
                        title: "Studio Command Capabilities Manifest",
                    },
                    {
                        href: `${siteUrl}/data/company.json`,
                        type: "application/json",
                        title: "Company Metadata",
                    },
                    {
                        href: `${siteUrl}/data/products.json`,
                        type: "application/json",
                        title: "Products Registry",
                    },
                    {
                        href: `${siteUrl}/data/open-works.json`,
                        type: "application/json",
                        title: "Open Works Registry",
                    },
                    {
                        href: `${siteUrl}/data/experiments.json`,
                        type: "application/json",
                        title: "Interactive Lab Registry",
                    },
                    {
                        href: `${siteUrl}/data/releases.json`,
                        type: "application/json",
                        title: "Releases Registry",
                    },
                    {
                        href: `${siteUrl}/data/search-index.json`,
                        type: "application/json",
                        title: "Local Search Index",
                    },
                ],
                "service-doc": [
                    {
                        href: `${siteUrl}/llms.txt`,
                        type: "text/markdown",
                        title: "LLM Site Directory",
                    },
                    {
                        href: `${siteUrl}/llms-full.txt`,
                        type: "text/markdown",
                        title: "Complete Studio Markdown Compendium",
                    },
                ],
            },
        ],
    };
    writeJson(path.join(wellKnownDir, "api-catalog"), apiCatalog);

    // 9. /.well-known/agent-skills/studio-discovery/SKILL.md + index.json (v0.2.0)
    const skillMarkdown = `---
name: studio-discovery
description: Read M.F. Miller Supply Co. products, open-source works, Rust/WASM lab demos, and Field Notes efficiently via Markdown content negotiation and typed JSON registries.
---

# M.F. Miller Supply Co. — Agent Discovery Skill

## Preferred Access Patterns

1. **Markdown Content Negotiation (\`Accept: text/markdown\`):**
   Request any public route on \`${siteUrl}\` with \`Accept: text/markdown\` to receive clean, frontmatter-annotated Markdown with \`Content-Type: text/markdown; charset=utf-8\` and \`x-markdown-tokens\` metadata.
2. **Direct Markdown Endpoints:**
   Every page is also available directly with a \`.md\` suffix (e.g. \`${siteUrl}/products/sentinel.md\`) or under \`/md/\` (e.g. \`${siteUrl}/md/index.md\`).
3. **Whole-Site Context:**
   - Index: \`${siteUrl}/llms.txt\`
   - Complete compendium: \`${siteUrl}/llms-full.txt\`
4. **Structured JSON Registries:**
   - API Catalog (RFC 9727): \`${siteUrl}/.well-known/api-catalog\`
   - Company: \`${siteUrl}/data/company.json\`
   - Products: \`${siteUrl}/data/products.json\`
   - Open Works: \`${siteUrl}/data/open-works.json\`
   - Interactive Lab: \`${siteUrl}/data/experiments.json\`
   - Releases: \`${siteUrl}/data/releases.json\`
   - Command Capabilities: \`${siteUrl}/data/capabilities.json\`
   - Search Index: \`${siteUrl}/data/search-index.json\`
5. **In-Browser WebMCP (\`navigator.modelContext\`):**
   Browser agents with WebMCP support automatically receive typed tools mapped 1:1 from \`@studio/commands\` (navigation, product/article opening, theme/catalog toggles, and active lab actions) without scraping the DOM.

## Content Policy

\`Content-Signal: search=yes, ai-input=yes, ai-train=no\`
`;
    const skillPath = path.join(wellKnownDir, "agent-skills", "studio-discovery", "SKILL.md");
    writeText(skillPath, skillMarkdown);
    const skillBytes = fs.readFileSync(skillPath);
    const skillDigest = `sha256:${crypto.createHash("sha256").update(skillBytes).digest("hex")}`;

    const agentSkillsIndex = {
        $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
        version: "0.2.0",
        skills: [
            {
                name: "studio-discovery",
                type: "skill-md",
                description:
                    "Read M.F. Miller Supply Co. products, open works, Rust/WASM lab demos, and Field Notes via Markdown content negotiation and typed JSON manifests.",
                url: `${siteUrl}/.well-known/agent-skills/studio-discovery/SKILL.md`,
                digest: skillDigest,
            },
        ],
    };
    writeJson(path.join(wellKnownDir, "agent-skills", "index.json"), agentSkillsIndex);

    return { markdownPages, wellKnownFiles: 3 };
}
