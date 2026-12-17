import { describe, expect, it } from "vitest";
import { onRequestGet, onRequestPost } from "../../functions/api/reactions";

interface VoteRow {
    slug: string;
    reaction: string;
    voter_hash: string;
    created_at: string;
}

function createFakeD1() {
    const rows: VoteRow[] = [];

    return {
        prepare(query: string) {
            let bound: unknown[] = [];
            return {
                bind(...values: unknown[]) {
                    bound = values;
                    return this;
                },
                async first<T = Record<string, unknown>>(): Promise<T | null> {
                    if (query.includes("COUNT(*) AS count FROM article_reaction_votes WHERE voter_hash")) {
                        const [voterHash, since] = bound as [string, string];
                        const count = rows.filter(
                            (r) => r.voter_hash === voterHash && r.created_at >= since,
                        ).length;
                        return { count } as unknown as T;
                    }
                    return null;
                },
                async all<T = Record<string, unknown>>(): Promise<{ results?: T[] }> {
                    if (query.includes("GROUP BY slug, reaction")) {
                        const slugSet = new Set(bound as string[]);
                        const grouped = new Map<string, number>();
                        for (const r of rows) {
                            if (slugSet.has(r.slug)) {
                                const key = `${r.slug}::${r.reaction}`;
                                grouped.set(key, (grouped.get(key) ?? 0) + 1);
                            }
                        }
                        return {
                            results: Array.from(grouped.entries()).map(([key, count]) => {
                                const [slug, reaction] = key.split("::");
                                return { slug, reaction, count };
                            }) as unknown as T[],
                        };
                    }
                    if (query.includes("GROUP BY reaction")) {
                        const [slug] = bound as [string];
                        const grouped = new Map<string, number>();
                        for (const r of rows) {
                            if (r.slug === slug) {
                                grouped.set(r.reaction, (grouped.get(r.reaction) ?? 0) + 1);
                            }
                        }
                        return {
                            results: Array.from(grouped.entries()).map(([reaction, count]) => ({
                                reaction,
                                count,
                            })) as unknown as T[],
                        };
                    }
                    if (query.includes("WHERE slug = ?1 AND voter_hash = ?2")) {
                        const [slug, voterHash] = bound as [string, string];
                        return {
                            results: rows
                                .filter((r) => r.slug === slug && r.voter_hash === voterHash)
                                .map((r) => ({ reaction: r.reaction })) as unknown as T[],
                        };
                    }
                    return { results: [] };
                },
                async run() {
                    if (query.includes("INSERT OR IGNORE INTO article_reaction_votes")) {
                        const [slug, reaction, voter_hash, created_at] = bound as [
                            string,
                            string,
                            string,
                            string,
                        ];
                        const exists = rows.some(
                            (r) => r.slug === slug && r.reaction === reaction && r.voter_hash === voter_hash,
                        );
                        if (!exists) {
                            rows.push({ slug, reaction, voter_hash, created_at });
                        }
                        return { success: true };
                    }
                    if (query.includes("DELETE FROM article_reaction_votes")) {
                        const [slug, reaction, voter_hash] = bound as [string, string, string];
                        const idx = rows.findIndex(
                            (r) => r.slug === slug && r.reaction === reaction && r.voter_hash === voter_hash,
                        );
                        if (idx >= 0) {
                            rows.splice(idx, 1);
                        }
                        return { success: true };
                    }
                    return { success: true };
                },
            };
        },
    };
}

describe("Cloudflare Pages Function: /api/reactions", () => {
    it("returns zero counts gracefully when CONTACT_DB is unbound", async () => {
        const res = await onRequestGet({
            request: new Request("https://mfmillersupplyco.com/api/reactions?slug=why-golf-averages-lie"),
            env: {},
        });
        expect(res.status).toBe(200);
        const body = (await res.json()) as {
            ok: boolean;
            storageConfigured: boolean;
            counts: Record<string, number>;
        };
        expect(body.ok).toBe(true);
        expect(body.storageConfigured).toBe(false);
        expect(body.counts).toEqual({ helpful: 0, insightful: 0, craft: 0, fire: 0 });
    });

    it("adds, deduplicates, and removes reactions per voter hash in D1", async () => {
        const db = createFakeD1();
        const env = { CONTACT_DB: db, CONTACT_HASH_SALT: "test-salt" };

        const addReq = new Request("https://mfmillersupplyco.com/api/reactions", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Origin: "https://mfmillersupplyco.com",
                "CF-Connecting-IP": "203.0.113.10",
            },
            body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "craft", action: "add" }),
        });
        const addRes = await onRequestPost({ request: addReq, env });
        expect(addRes.status).toBe(200);
        const addBody = (await addRes.json()) as {
            ok: boolean;
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(addBody.counts.craft).toBe(1);
        expect(addBody.viewerReactions).toEqual(["craft"]);

        // Duplicate add from same IP is idempotent
        const dupRes = await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                    "CF-Connecting-IP": "203.0.113.10",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "craft", action: "add" }),
            }),
            env,
        });
        const dupBody = (await dupRes.json()) as { counts: Record<string, number> };
        expect(dupBody.counts.craft).toBe(1);

        // Second distinct visitor increments count to 2
        const secondRes = await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                    "CF-Connecting-IP": "203.0.113.99",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "craft", action: "add" }),
            }),
            env,
        });
        const secondBody = (await secondRes.json()) as { counts: Record<string, number> };
        expect(secondBody.counts.craft).toBe(2);

        // Removing first visitor's vote drops count back to 1
        const removeRes = await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                    "CF-Connecting-IP": "203.0.113.10",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "craft", action: "remove" }),
            }),
            env,
        });
        const removeBody = (await removeRes.json()) as {
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(removeBody.counts.craft).toBe(1);
        expect(removeBody.viewerReactions).toEqual([]);
    });

    it("rejects disallowed origins and invalid payloads", async () => {
        const badOrigin = await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://evil.example",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "helpful", action: "add" }),
            }),
            env: {},
        });
        expect(badOrigin.status).toBe(403);

        const badReaction = await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "rocket", action: "add" }),
            }),
            env: {},
        });
        expect(badReaction.status).toBe(400);
    });

    it("returns batched reaction counts across multiple slugs in one GET request", async () => {
        const db = createFakeD1();
        const env = { CONTACT_DB: db, CONTACT_HASH_SALT: "test-salt" };

        await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                    "CF-Connecting-IP": "203.0.113.10",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "helpful", action: "add" }),
            }),
            env,
        });
        await onRequestPost({
            request: new Request("https://mfmillersupplyco.com/api/reactions", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Origin: "https://mfmillersupplyco.com",
                    "CF-Connecting-IP": "203.0.113.11",
                },
                body: JSON.stringify({ slug: "why-golf-averages-lie", reaction: "helpful", action: "add" }),
            }),
            env,
        });

        const batchRes = await onRequestGet({
            request: new Request(
                "https://mfmillersupplyco.com/api/reactions?slugs=why-golf-averages-lie,software-for-the-things-that-matter",
            ),
            env,
        });
        expect(batchRes.status).toBe(200);
        const batchBody = (await batchRes.json()) as {
            ok: boolean;
            bySlug: Record<string, Record<string, number>>;
        };
        expect(batchBody.ok).toBe(true);
        expect(batchBody.bySlug["why-golf-averages-lie"]).toEqual({
            helpful: 2,
            insightful: 0,
            craft: 0,
            fire: 0,
        });
        expect(batchBody.bySlug["software-for-the-things-that-matter"]).toEqual({
            helpful: 0,
            insightful: 0,
            craft: 0,
            fire: 0,
        });
    });
});
