import type { SearchDocument, SearchDocumentKind, SearchIndex } from "@studio/contracts";

export interface SearchResult {
    document: SearchDocument;
    score: number;
    matchedTerms: string[];
}

export interface SearchOptions {
    kinds?: SearchDocumentKind[];
    limit?: number;
}

export function normalizeQuery(raw: string): string[] {
    return raw
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .map((term) => term.trim())
        .filter((term) => term.length > 0);
}

export function scoreDocument(doc: SearchDocument, terms: string[]): SearchResult | null {
    if (terms.length === 0) {
        return { document: doc, score: 1, matchedTerms: [] };
    }

    const title = doc.title.toLowerCase();
    const subtitle = doc.subtitle.toLowerCase();
    const summary = doc.summary.toLowerCase();
    const keywords = doc.keywords.map((k) => k.toLowerCase());
    const category = (doc.category ?? "").toLowerCase();

    let totalScore = 0;
    const matchedTerms: string[] = [];

    for (const term of terms) {
        let termScore = 0;
        if (title === term) {
            termScore += 40;
        } else if (title.startsWith(term)) {
            termScore += 28;
        } else if (title.includes(term)) {
            termScore += 20;
        }

        if (subtitle.includes(term)) {
            termScore += 12;
        }

        if (keywords.some((kw) => kw === term)) {
            termScore += 18;
        } else if (keywords.some((kw) => kw.includes(term))) {
            termScore += 10;
        }

        if (category.includes(term)) {
            termScore += 8;
        }

        if (summary.includes(term)) {
            termScore += 6;
        }

        if (termScore === 0) {
            return null;
        }

        totalScore += termScore;
        matchedTerms.push(term);
    }

    // Slight relevance preference for primary studio entities over secondary pages
    if (doc.kind === "product") {
        totalScore += 4;
    } else if (doc.kind === "experiment" || doc.kind === "open-work") {
        totalScore += 2;
    }

    return {
        document: doc,
        score: totalScore,
        matchedTerms,
    };
}

export function searchDocuments(
    documents: readonly SearchDocument[],
    query: string,
    options: SearchOptions = {},
): SearchResult[] {
    const terms = normalizeQuery(query);
    const kindSet = options.kinds ? new Set(options.kinds) : null;
    const limit = options.limit ?? 25;

    const results: SearchResult[] = [];
    for (const doc of documents) {
        if (kindSet && !kindSet.has(doc.kind)) {
            continue;
        }
        const scored = scoreDocument(doc, terms);
        if (scored) {
            results.push(scored);
        }
    }

    results.sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        return a.document.title.localeCompare(b.document.title);
    });

    return results.slice(0, limit);
}

export function buildSearchIndex(documents: SearchDocument[], generatedAt: string): SearchIndex {
    const sorted = [...documents].sort((a, b) => a.id.localeCompare(b.id));
    return {
        schemaVersion: "1.0.0",
        generatedAt,
        documents: sorted,
    };
}
