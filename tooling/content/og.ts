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
    const titleFontSize = titleLength > 44 ? 46 : titleLength > 28 ? 54 : 62;
    const titleMaxChars = titleLength > 44 ? 32 : titleLength > 28 ? 27 : 23;
    const titleLineHeight = Math.round(titleFontSize * 1.16);
    const titleLines = wrapText(spec.title, titleMaxChars, 3);

    const subtitleLines = wrapText(spec.subtitle, 60, 3);
    const titleStartY = spec.eyebrow ? 248 : 232;
    const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 24;

    const titleTspans = titleLines
        .map(
            (line, idx) => `<tspan x="82" dy="${idx === 0 ? 0 : titleLineHeight}">${escapeSvg(line)}</tspan>`,
        )
        .join("");

    const subtitleTspans = subtitleLines
        .map((line, idx) => `<tspan x="82" dy="${idx === 0 ? 0 : 34}">${escapeSvg(line)}</tspan>`)
        .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
        <pattern id="draft-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#D8D2C2" stroke-width="0.6" stroke-opacity="0.45" />
        </pattern>
    </defs>

    <!-- Warm paper broadsheet ground -->
    <rect width="1200" height="630" fill="#F4F1E8" />
    <!-- Subtle right-margin drafting grid band -->
    <rect x="948" y="36" width="216" height="558" fill="url(#draft-grid)" />

    <!-- Outer broadsheet frame -->
    <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#C8C1AE" stroke-width="1.5" />
    <!-- Top accent bar -->
    <rect x="36" y="36" width="1128" height="6" fill="${spec.accentColor}" />

    <!-- Masthead row -->
    <g transform="translate(82, 74)">
        <rect width="38" height="38" rx="4" fill="#F4F1E8" />
        <rect x="2" y="2" width="34" height="34" rx="2.5" stroke="#314B3C" stroke-width="2" fill="none" />
        <rect x="6" y="6" width="26" height="26" rx="1" stroke="#314B3C" stroke-width="1" stroke-opacity="0.45" fill="none" />
        <path d="M10.5 27.5V11.5L19 20.5L27.5 11.5V27.5" stroke="#222720" stroke-width="2.5" stroke-linecap="square" stroke-linejoin="miter" fill="none" />
        <line x1="19" y1="20.5" x2="19" y2="28" stroke="#222720" stroke-width="1.7" stroke-linecap="square" />
        <circle cx="19" cy="10" r="1.5" fill="#A66C43" />
    </g>

    <text x="136" y="99" font-family="Menlo, Monaco, monospace" font-size="17" font-weight="600" letter-spacing="2.2" fill="#222720">
        M.F. MILLER SUPPLY CO.
    </text>

    <text x="1118" y="99" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="15" font-weight="500" letter-spacing="1.8" fill="${spec.accentColor}">
        ${escapeSvg(spec.kicker.toUpperCase())}
    </text>

    <!-- Masthead hairline -->
    <line x1="82" y1="138" x2="1118" y2="138" stroke="#D2CCB9" stroke-width="1.2" />

    <!-- Right-side subtle drafting registration mark -->
    <g stroke="#B8B19E" stroke-width="1" opacity="0.7">
        <line x1="1084" y1="200" x2="1116" y2="200" />
        <line x1="1100" y1="184" x2="1100" y2="216" />
        <circle cx="1100" cy="200" r="10" fill="none" />
    </g>

    <!-- Optional eyebrow -->
    ${
        spec.eyebrow
            ? `<text x="82" y="196" font-family="Menlo, Monaco, monospace" font-size="15" font-weight="600" letter-spacing="1.8" fill="#A66C43">${escapeSvg(spec.eyebrow.toUpperCase())}</text>`
            : ""
    }

    <!-- Main headline -->
    <text x="82" y="${titleStartY}" font-family="Georgia, 'Times New Roman', serif" font-size="${titleFontSize}" font-weight="500" fill="#1C211D">
        ${titleTspans}
    </text>

    <!-- Supporting deck -->
    <text x="82" y="${subtitleStartY}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="24" font-weight="400" fill="#4B534C">
        ${subtitleTspans}
    </text>

    <!-- Footer hairline -->
    <line x1="82" y1="518" x2="1118" y2="518" stroke="#D2CCB9" stroke-width="1.2" />

    <text x="82" y="558" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="17" fill="#5A635B">
        Lehigh Valley, Pennsylvania · Independent by design.
    </text>
    <text x="1118" y="558" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="16" font-weight="500" fill="#314B3C">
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
            accentColor: "#314B3C",
            footerRight: host,
        },
        ...content.products.map((p): OgCardSpec => ({
            filename: `products-${p.frontmatter.slug}.png`,
            kicker: `Product · ${p.frontmatter.lifecycleStatus.replace(/-/g, " ")}`,
            eyebrow: p.frontmatter.platforms.slice(0, 3).join(" · "),
            title: p.frontmatter.name,
            subtitle: p.frontmatter.tagline,
            accentColor: p.frontmatter.accentTheme === "sentinel" ? "#8E5233" : "#314B3C",
            footerRight: `${host}/products/${p.frontmatter.slug}`,
        })),
        ...content.experiments.map((e): OgCardSpec => ({
            filename: `lab-${e.frontmatter.slug}.png`,
            kicker: `Interactive Lab · ${e.frontmatter.runtime}`,
            eyebrow: `Crates: ${e.frontmatter.sourceCrates.join(", ")}`,
            title: e.frontmatter.title,
            subtitle: e.frontmatter.subtitle,
            accentColor: "#314B3C",
            footerRight: `${host}/lab`,
        })),
        ...content.articles.map((a): OgCardSpec => ({
            filename: `field-notes-${a.frontmatter.slug}.png`,
            kicker: `Field Notes · ${a.frontmatter.category}`,
            eyebrow: `${a.frontmatter.publishedAt} · ${a.readingTimeMinutes} min read`,
            title: a.frontmatter.title,
            subtitle: a.frontmatter.subtitle,
            accentColor: "#314B3C",
            footerRight: `${host}/field-notes`,
        })),
        ...content.openWorks.map((w): OgCardSpec => ({
            filename: `open-works-${w.frontmatter.slug}.png`,
            kicker: `Open Works · ${w.frontmatter.license}`,
            eyebrow: `${w.frontmatter.kind} · ${w.frontmatter.languages.join(" / ")}`,
            title: w.frontmatter.name,
            subtitle: w.frontmatter.summary,
            accentColor: "#314B3C",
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
