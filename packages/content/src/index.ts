import fs from "node:fs";
import path from "node:path";
import {
    ArticleFrontmatterSchema,
    type ArticleFrontmatter,
    CompanyInfoSchema,
    type CompanyInfo,
    ExperimentFrontmatterSchema,
    type ExperimentFrontmatter,
    OpenWorkFrontmatterSchema,
    type OpenWorkFrontmatter,
    ProductFrontmatterSchema,
    type ProductFrontmatter,
    ReleaseFrontmatterSchema,
    type ReleaseFrontmatter,
    type RenderedDocument,
    type TocHeading,
} from "@studio/contracts";
import matter from "gray-matter";
import katex from "katex";
import { Marked } from "marked";
import type { z } from "zod";

export interface ContentLoadOptions {
    contentDir: string;
    includeDrafts?: boolean;
}

export interface StudioContentRegistry {
    company: CompanyInfo;
    products: RenderedDocument<ProductFrontmatter>[];
    openWorks: RenderedDocument<OpenWorkFrontmatter>[];
    experiments: RenderedDocument<ExperimentFrontmatter>[];
    articles: RenderedDocument<ArticleFrontmatter>[];
    releases: RenderedDocument<ReleaseFrontmatter>[];
}

export interface ValidationIssue {
    severity: "error" | "warning";
    file: string;
    message: string;
}

export function slugifyHeading(text: string): string {
    return text
        .toLowerCase()
        .replace(/<[^>]+>/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
}

function renderMathExpressions(markdown: string): string {
    // Render display math $$...$$ first, skipping fenced code blocks
    const segments = markdown.split(/(```[\s\S]*?```)/g);
    return segments
        .map((segment, index) => {
            if (index % 2 === 1) {
                return segment;
            }
            const withDisplay = segment.replace(/\$\$([\s\S]+?)\$\$/g, (_match, expr: string) => {
                try {
                    return `\n<div class="math-display">${katex.renderToString(expr.trim(), {
                        displayMode: true,
                        throwOnError: false,
                    })}</div>\n`;
                } catch {
                    return `<pre class="math-fallback">${expr.trim()}</pre>`;
                }
            });
            // Inline math $...$ avoiding escaped \$ and currency like $100
            return withDisplay.replace(
                /(?<!\\)\$(?!\s|\d)([^\n$]+?)(?<!\s|\\)\$/g,
                (_match, expr: string) => {
                    try {
                        return katex.renderToString(expr.trim(), {
                            displayMode: false,
                            throwOnError: false,
                        });
                    } catch {
                        return `<code>${expr.trim()}</code>`;
                    }
                },
            );
        })
        .join("");
}

export function renderMarkdown(rawBody: string): {
    html: string;
    headings: TocHeading[];
    wordCount: number;
    readingTimeMinutes: number;
} {
    const headings: TocHeading[] = [];
    const seenIds = new Map<string, number>();

    const marked = new Marked({
        gfm: true,
        breaks: false,
    });

    marked.use({
        renderer: {
            heading({ tokens, depth }) {
                const inner = this.parser.parseInline(tokens);
                const plainText = inner.replace(/<[^>]+>/g, "").trim();
                const baseId = slugifyHeading(plainText) || "section";
                const count = seenIds.get(baseId) ?? 0;
                seenIds.set(baseId, count + 1);
                const id = count === 0 ? baseId : `${baseId}-${count + 1}`;
                if (depth === 2 || depth === 3) {
                    headings.push({ id, text: plainText, depth });
                }
                return `<h${depth} id="${id}"><a class="heading-anchor" href="#${id}" aria-label="Link to ${plainText}">${inner}</a></h${depth}>\n`;
            },
        },
    });

    const preprocessed = renderMathExpressions(rawBody);
    const parsedHtml = marked.parse(preprocessed) as string;
    const html = parsedHtml.replace(
        /<table(\b[^>]*)>([\s\S]*?)<\/table>/g,
        '<div class="studio-table-wrap" role="region" aria-label="Scrollable data table" tabindex="0"><table$1>$2</table></div>',
    );
    const stripped = rawBody
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/[#*_`[\]()>-]/g, " ")
        .trim();
    const wordCount = stripped.length === 0 ? 0 : stripped.split(/\s+/).length;
    const readingTimeMinutes = Math.max(1, Math.round(wordCount / 220));

    return {
        html,
        headings,
        wordCount,
        readingTimeMinutes,
    };
}

function readMarkdownCollection<T extends { status: "draft" | "published" }>(
    dirPath: string,
    schema: z.ZodType<T>,
    includeDrafts: boolean,
): RenderedDocument<T>[] {
    if (!fs.existsSync(dirPath)) {
        return [];
    }

    const files = fs
        .readdirSync(dirPath)
        .filter((file) => file.endsWith(".md") || file.endsWith(".mdx"))
        .sort();

    const documents: RenderedDocument<T>[] = [];
    for (const file of files) {
        const fullPath = path.join(dirPath, file);
        const raw = fs.readFileSync(fullPath, "utf8");
        const parsed = matter(raw);
        const result = schema.safeParse(parsed.data);
        if (!result.success) {
            const details = result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
            throw new Error(`Invalid frontmatter in ${fullPath}: ${details}`);
        }
        if (!includeDrafts && result.data.status === "draft") {
            continue;
        }
        const rendered = renderMarkdown(parsed.content.trim());
        documents.push({
            frontmatter: result.data,
            rawBody: parsed.content.trim(),
            html: rendered.html,
            headings: rendered.headings,
            wordCount: rendered.wordCount,
            readingTimeMinutes: rendered.readingTimeMinutes,
            sourcePath: fullPath,
        });
    }

    return documents;
}

export function loadStudioContent(options: ContentLoadOptions): StudioContentRegistry {
    const includeDrafts = options.includeDrafts ?? false;
    const companyPath = path.join(options.contentDir, "company", "studio.json");
    if (!fs.existsSync(companyPath)) {
        throw new Error(`Missing canonical company metadata file: ${companyPath}`);
    }
    const rawCompany = JSON.parse(fs.readFileSync(companyPath, "utf8")) as unknown;
    const company = CompanyInfoSchema.parse(rawCompany);

    const products = readMarkdownCollection(
        path.join(options.contentDir, "products"),
        ProductFrontmatterSchema,
        includeDrafts,
    ).sort((a, b) => a.frontmatter.featuredOrder - b.frontmatter.featuredOrder);

    const openWorks = readMarkdownCollection(
        path.join(options.contentDir, "open-works"),
        OpenWorkFrontmatterSchema,
        includeDrafts,
    ).sort((a, b) => a.frontmatter.name.localeCompare(b.frontmatter.name));

    const experiments = readMarkdownCollection(
        path.join(options.contentDir, "experiments"),
        ExperimentFrontmatterSchema,
        includeDrafts,
    ).sort((a, b) => b.frontmatter.publishedAt.localeCompare(a.frontmatter.publishedAt));

    const articles = readMarkdownCollection(
        path.join(options.contentDir, "articles"),
        ArticleFrontmatterSchema,
        includeDrafts,
    ).sort((a, b) => b.frontmatter.publishedAt.localeCompare(a.frontmatter.publishedAt));

    const releases = readMarkdownCollection(
        path.join(options.contentDir, "releases"),
        ReleaseFrontmatterSchema,
        includeDrafts,
    ).sort((a, b) => b.frontmatter.date.localeCompare(a.frontmatter.date));

    return {
        company,
        products,
        openWorks,
        experiments,
        articles,
        releases,
    };
}

export function validateStudioContent(contentDir: string): ValidationIssue[] {
    const issues: ValidationIssue[] = [];

    let allContent: StudioContentRegistry;
    try {
        allContent = loadStudioContent({ contentDir, includeDrafts: true });
    } catch (error) {
        issues.push({
            severity: "error",
            file: contentDir,
            message: error instanceof Error ? error.message : String(error),
        });
        return issues;
    }

    const checkDuplicates = <T extends { id: string; slug: string }>(
        docs: RenderedDocument<T>[],
        collectionName: string,
    ) => {
        const ids = new Set<string>();
        const slugs = new Set<string>();
        for (const doc of docs) {
            if (ids.has(doc.frontmatter.id)) {
                issues.push({
                    severity: "error",
                    file: doc.sourcePath,
                    message: `Duplicate ${collectionName} id "${doc.frontmatter.id}"`,
                });
            }
            ids.add(doc.frontmatter.id);

            if (slugs.has(doc.frontmatter.slug)) {
                issues.push({
                    severity: "error",
                    file: doc.sourcePath,
                    message: `Duplicate ${collectionName} slug "${doc.frontmatter.slug}"`,
                });
            }
            slugs.add(doc.frontmatter.slug);
        }
    };

    checkDuplicates(allContent.products, "product");
    checkDuplicates(allContent.openWorks, "open-work");
    checkDuplicates(allContent.experiments, "experiment");
    checkDuplicates(allContent.articles, "article");
    checkDuplicates(allContent.releases, "release");

    const publishedProducts = new Set(
        allContent.products
            .filter((d) => d.frontmatter.status === "published")
            .map((d) => d.frontmatter.slug),
    );
    const publishedOpenWorks = new Set(
        allContent.openWorks
            .filter((d) => d.frontmatter.status === "published")
            .map((d) => d.frontmatter.slug),
    );
    const publishedExperiments = new Set(
        allContent.experiments
            .filter((d) => d.frontmatter.status === "published")
            .map((d) => d.frontmatter.slug),
    );
    const publishedArticles = new Set(
        allContent.articles
            .filter((d) => d.frontmatter.status === "published")
            .map((d) => d.frontmatter.slug),
    );

    for (const product of allContent.products) {
        for (const slug of product.frontmatter.relatedArticles) {
            if (!publishedArticles.has(slug)) {
                issues.push({
                    severity: "error",
                    file: product.sourcePath,
                    message: `Broken or unpublished relatedArticle reference "${slug}"`,
                });
            }
        }
        for (const slug of product.frontmatter.relatedExperiments) {
            if (!publishedExperiments.has(slug)) {
                issues.push({
                    severity: "error",
                    file: product.sourcePath,
                    message: `Broken or unpublished relatedExperiment reference "${slug}"`,
                });
            }
        }
        for (const slug of product.frontmatter.relatedOpenWorks) {
            if (!publishedOpenWorks.has(slug)) {
                issues.push({
                    severity: "error",
                    file: product.sourcePath,
                    message: `Broken or unpublished relatedOpenWork reference "${slug}"`,
                });
            }
        }
    }

    for (const work of allContent.openWorks) {
        if (work.frontmatter.parentProduct && !publishedProducts.has(work.frontmatter.parentProduct)) {
            issues.push({
                severity: "error",
                file: work.sourcePath,
                message: `Unknown parentProduct "${work.frontmatter.parentProduct}"`,
            });
        }
    }

    for (const exp of allContent.experiments) {
        if (exp.frontmatter.relatedProduct && !publishedProducts.has(exp.frontmatter.relatedProduct)) {
            issues.push({
                severity: "error",
                file: exp.sourcePath,
                message: `Unknown relatedProduct "${exp.frontmatter.relatedProduct}"`,
            });
        }
    }

    for (const article of allContent.articles) {
        if (article.frontmatter.status === "draft") {
            continue;
        }
        for (const slug of article.frontmatter.relatedProducts) {
            if (!publishedProducts.has(slug)) {
                issues.push({
                    severity: "error",
                    file: article.sourcePath,
                    message: `Unknown relatedProduct "${slug}"`,
                });
            }
        }
        for (const slug of article.frontmatter.relatedExperiments) {
            if (!publishedExperiments.has(slug)) {
                issues.push({
                    severity: "error",
                    file: article.sourcePath,
                    message: `Unknown relatedExperiment "${slug}"`,
                });
            }
        }
        for (const slug of article.frontmatter.relatedOpenWorks) {
            if (!publishedOpenWorks.has(slug)) {
                issues.push({
                    severity: "error",
                    file: article.sourcePath,
                    message: `Unknown relatedOpenWork "${slug}"`,
                });
            }
        }
    }

    for (const release of allContent.releases) {
        if (release.frontmatter.productSlug && !publishedProducts.has(release.frontmatter.productSlug)) {
            issues.push({
                severity: "error",
                file: release.sourcePath,
                message: `Unknown productSlug "${release.frontmatter.productSlug}"`,
            });
        }
        if (release.frontmatter.openWorkSlug && !publishedOpenWorks.has(release.frontmatter.openWorkSlug)) {
            issues.push({
                severity: "error",
                file: release.sourcePath,
                message: `Unknown openWorkSlug "${release.frontmatter.openWorkSlug}"`,
            });
        }
    }

    return issues;
}

export function resolveContentDir(cwd = process.cwd()): string {
    const direct = path.join(cwd, "content");
    if (fs.existsSync(path.join(direct, "company", "studio.json"))) {
        return direct;
    }
    const parentTwo = path.resolve(cwd, "..", "..", "content");
    if (fs.existsSync(path.join(parentTwo, "company", "studio.json"))) {
        return parentTwo;
    }
    throw new Error(`Could not locate studio content directory from ${cwd}`);
}
