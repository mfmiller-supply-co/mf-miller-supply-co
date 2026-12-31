import { loadStudioContent, resolveContentDir, type StudioContentRegistry } from "@studio/content";
import type { ArticleFrontmatter, ProductFrontmatter } from "@studio/contracts";

let cachedContent: StudioContentRegistry | null = null;

export function getStudioContent(): StudioContentRegistry {
    if (!cachedContent || process.env.NODE_ENV === "development") {
        cachedContent = loadStudioContent({
            contentDir: resolveContentDir(),
            includeDrafts: false,
        });
    }
    return cachedContent;
}

export function getSiteUrl(): string {
    const content = getStudioContent();
    return (process.env.NEXT_PUBLIC_SITE_URL || content.company.siteUrl).replace(/\/$/, "");
}

export function formatLifecycleLabel(status: string): string {
    switch (status) {
        case "active-development":
            return "Active Development";
        case "private-beta":
            return "Private Beta";
        case "personal-infrastructure":
            return "Personal Infrastructure";
        case "open-specification":
            return "Open Specification";
        case "published":
            return "Published";
        case "archived":
            return "Archived";
        default:
            return status;
    }
}

export function formatDateLong(dateStr: string): string {
    const [year, month, day] = dateStr.split("-").map(Number);
    if (!year || !month || !day) {
        return dateStr;
    }
    const date = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    return new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        timeZone: "UTC",
    }).format(date);
}

export function buildOrganizationJsonLd() {
    const { company } = getStudioContent();
    const siteUrl = getSiteUrl();
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: company.name,
        legalName: "M. F. Miller Supply Co",
        url: siteUrl,
        description: company.positioning,
        foundingDate: String(company.establishedYear),
        founder: {
            "@type": "Person",
            name: company.founder.name,
            url: company.founder.personalSite,
            sameAs: [company.founder.githubUrl],
        },
        address: {
            "@type": "PostalAddress",
            addressRegion: "PA",
            addressCountry: "US",
            addressLocality: company.location.region,
        },
        sameAs: company.links.map((l) => l.url),
    };
}

export function buildProductJsonLd(product: ProductFrontmatter) {
    const { company } = getStudioContent();
    const siteUrl = getSiteUrl();
    return {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: product.name,
        description: product.description,
        applicationCategory: product.category,
        operatingSystem: product.platforms.join(", "),
        url: product.website ?? `${siteUrl}/products/${product.slug}`,
        creator: {
            "@type": "Organization",
            name: company.name,
            url: siteUrl,
        },
    };
}

export function buildArticleJsonLd(article: ArticleFrontmatter) {
    const { company } = getStudioContent();
    const siteUrl = getSiteUrl();
    return {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.summary,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt ?? article.publishedAt,
        author: {
            "@type": "Person",
            name: article.author,
        },
        publisher: {
            "@type": "Organization",
            name: company.name,
            url: siteUrl,
        },
        mainEntityOfPage: `${siteUrl}/field-notes/${article.slug}`,
    };
}
