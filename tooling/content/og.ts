import fs from "node:fs";
import path from "node:path";
import type { loadStudioContent } from "@studio/content";
import sharp from "sharp";

type LoadedStudioContent = ReturnType<typeof loadStudioContent>;

interface OgCardSpec {
    filename: string;
    kicker: string;
    eyebrow?: string;
    title: string;
    subtitle: string;
    accentColor: string;
    footerRight: string;
}

function escapeSvg(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";

    for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxCharsPerLine) {
            current = candidate;
        } else {
            if (current) {
                lines.push(current);
                if (lines.length === maxLines) {
                    const last = lines[maxLines - 1] ?? "";
                    lines[maxLines - 1] = `${last.replace(/[.,;:—–-]+$/, "")}…`;
                    return lines;
                }
            }
            current = word;
        }
    }

    if (current && lines.length < maxLines) {
        lines.push(current);
    }
    return lines;
}

function renderCardSvg(spec: OgCardSpec): string {
    const titleLength = spec.title.length;
    const titleFontSize = titleLength > 44 ? 46 : titleLength > 28 ? 54 : 64;
    const titleMaxChars = titleLength > 44 ? 32 : titleLength > 28 ? 27 : 23;
    const titleLineHeight = Math.round(titleFontSize * 1.14);
    const titleLines = wrapText(spec.title, titleMaxChars, 3);

    const subtitleLines = wrapText(spec.subtitle, 58, 3);
    const titleStartY = spec.eyebrow ? 250 : 234;
    const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 26;

    const titleTspans = titleLines
        .map(
            (line, idx) => `<tspan x="84" dy="${idx === 0 ? 0 : titleLineHeight}">${escapeSvg(line)}</tspan>`,
        )
        .join("");

    const subtitleTspans = subtitleLines
        .map((line, idx) => `<tspan x="84" dy="${idx === 0 ? 0 : 34}">${escapeSvg(line)}</tspan>`)
        .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
        <radialGradient id="emerald-glow" cx="50%" cy="0%" r="75%">
            <stop offset="0%" stop-color="${spec.accentColor}" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#080B0A" stop-opacity="0" />
        </radialGradient>
        <pattern id="precision-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-opacity="0.045" />
        </pattern>
    </defs>

    <!-- Obsidian ground + precision grid + emerald ambient aura -->
    <rect width="1200" height="630" fill="#080B0A" />
    <rect width="1200" height="630" fill="url(#precision-grid)" />
    <rect width="1200" height="630" fill="url(#emerald-glow)" />

    <!-- Sleek frosted glass outer card -->
    <rect x="40" y="40" width="1120" height="550" rx="22" fill="#0F1412" fill-opacity="0.78" stroke="#FFFFFF" stroke-opacity="0.12" stroke-width="1.5" />
    <!-- Top specular glass highlight -->
    <line x1="64" y1="41" x2="1136" y2="41" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1" />

    <!-- Masthead row -->
    <g transform="translate(84, 78)">
        <rect width="36" height="36" rx="8" fill="#13221B" stroke="${spec.accentColor}" stroke-width="1.5" stroke-opacity="0.6" />
        <path d="M10 25.5V11L18 19.5L26 11V25.5" stroke="#F2F5F3" stroke-width="2.2" stroke-linecap="square" stroke-linejoin="miter" fill="none" />
        <line x1="18" y1="19.5" x2="18" y2="26.5" stroke="#F2F5F3" stroke-width="1.5" stroke-linecap="square" />
        <circle cx="18" cy="9.5" r="1.6" fill="${spec.accentColor}" />
    </g>

    <text x="136" y="102" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="19" font-weight="600" letter-spacing="-0.4" fill="#F2F5F3">
        M.F. Miller Supply Co.
    </text>

    <text x="1116" y="101" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="14" font-weight="500" letter-spacing="1.6" fill="${spec.accentColor}">
        ${escapeSvg(spec.kicker.toUpperCase())}
    </text>

    <!-- Masthead hairline -->
    <line x1="84" y1="142" x2="1116" y2="142" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1" />

    <!-- Optional eyebrow pill -->
    ${
        spec.eyebrow
            ? `<text x="84" y="196" font-family="Menlo, Monaco, monospace" font-size="15" font-weight="500" letter-spacing="1.6" fill="${spec.accentColor}">${escapeSvg(spec.eyebrow.toUpperCase())}</text>`
            : ""
    }

    <!-- Main display headline -->
    <text x="84" y="${titleStartY}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="${titleFontSize}" font-weight="600" letter-spacing="-1.6" fill="#F2F5F3">
        ${titleTspans}
    </text>

    <!-- Supporting deck -->
    <text x="84" y="${subtitleStartY}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="24" font-weight="400" fill="#A6B2AC">
        ${subtitleTspans}
    </text>

    <!-- Footer hairline -->
    <line x1="84" y1="516" x2="1116" y2="516" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1" />

    <text x="84" y="556" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="17" fill="#76847C">
        Lehigh Valley, Pennsylvania · Independent by design.
    </text>
    <text x="1116" y="556" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="16" font-weight="500" fill="${spec.accentColor}">
        ${escapeSvg(spec.footerRight)}
    </text>
</svg>`;
}

export async function generateOpenGraphImages(
    content: LoadedStudioContent,
    publicDir: string,
    siteUrl: string,
): Promise<number> {
    const ogDir = path.join(publicDir, "og");
    fs.rmSync(ogDir, { recursive: true, force: true });
    fs.mkdirSync(ogDir, { recursive: true });

    const host = new URL(siteUrl).host;

    const specs: OgCardSpec[] = [
        {
            filename: "home.png",
            kicker: "Independent Software Studio",
            eyebrow: "Lehigh Valley · Est. 2026",
            title: content.company.tagline,
            subtitle: content.company.positioning,
            accentColor: "#34D399",
            footerRight: host,
        },
        ...content.products.map((p): OgCardSpec => ({
            filename: `products-${p.frontmatter.slug}.png`,
            kicker: `Product · ${p.frontmatter.lifecycleStatus.replace(/-/g, " ")}`,
            eyebrow: p.frontmatter.platforms.slice(0, 3).join(" · "),
            title: p.frontmatter.name,
            subtitle: p.frontmatter.tagline,
            accentColor: p.frontmatter.accentTheme === "sentinel" ? "#E5A572" : "#34D399",
            footerRight: `${host}/products/${p.frontmatter.slug}`,
        })),
        ...content.experiments.map((e): OgCardSpec => ({
            filename: `lab-${e.frontmatter.slug}.png`,
            kicker: `Interactive Lab · ${e.frontmatter.runtime}`,
            eyebrow: `Crates: ${e.frontmatter.sourceCrates.join(", ")}`,
            title: e.frontmatter.title,
            subtitle: e.frontmatter.subtitle,
            accentColor: "#34D399",
            footerRight: `${host}/lab`,
        })),
        ...content.articles.map((a): OgCardSpec => ({
            filename: `field-notes-${a.frontmatter.slug}.png`,
            kicker: `Field Notes · ${a.frontmatter.category}`,
            eyebrow: `${a.frontmatter.publishedAt} · ${a.readingTimeMinutes} min read`,
            title: a.frontmatter.title,
            subtitle: a.frontmatter.subtitle,
            accentColor: "#34D399",
            footerRight: `${host}/field-notes`,
        })),
        ...content.openWorks.map((w): OgCardSpec => ({
            filename: `open-works-${w.frontmatter.slug}.png`,
            kicker: `Open Works · ${w.frontmatter.license}`,
            eyebrow: `${w.frontmatter.kind} · ${w.frontmatter.languages.join(" / ")}`,
            title: w.frontmatter.name,
            subtitle: w.frontmatter.summary,
            accentColor: "#34D399",
            footerRight: `${host}/open-works`,
        })),
    ];

    await Promise.all(
        specs.map(async (spec) => {
            const svg = renderCardSvg(spec);
            const targetPath = path.join(ogDir, spec.filename);
            await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile(targetPath);
        }),
    );

    return specs.length;
}
