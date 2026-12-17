import { describe, expect, it } from "vitest";
import { onRequest, onRequestGet, onRequestPost } from "../functions/api/reactions";

interface VoteRow {
    slug: string;
    reaction: string;
    voter_hash: string;
    created_at: string;
}

function createMockD1(initialRows: VoteRow[] = []) {
    const rows: VoteRow[] = [...initialRows];

    return {
        rows,
        prepare(query: string) {
            let params: unknown[] = [];
            const stmt = {
                bind(...values: unknown[]) {
                    params = values;
                    return stmt;
                },
                async first<T = Record<string, unknown>>(): Promise<T | null> {
                    if (
                        query.includes(
                            "SELECT COUNT(*) AS count FROM article_reaction_votes WHERE voter_hash",
                        )
                    ) {
                        const voterHash = String(params[0] ?? "");
                        const since = String(params[1] ?? "");
                        const count = rows.filter(
                            (r) => r.voter_hash === voterHash && r.created_at >= since,
                        ).length;
                        return { count } as T;
                    }
                    return null;
                },
                async all<T = Record<string, unknown>>(): Promise<{ results?: T[] }> {
                    if (query.includes("WHERE slug IN (")) {
                        const slugSet = new Set(params.map(String));
                        const grouped = new Map<string, { slug: string; reaction: string; count: number }>();
                        for (const row of rows) {
                            if (!slugSet.has(row.slug)) continue;
                            const key = `${row.slug}::${row.reaction}`;
                            const prev = grouped.get(key);
                            if (prev) {
                                prev.count += 1;
                            } else {
                                grouped.set(key, { slug: row.slug, reaction: row.reaction, count: 1 });
                            }
                        }
                        return { results: Array.from(grouped.values()) as T[] };
                    }
                    if (query.includes("GROUP BY reaction")) {
                        const slug = String(params[0] ?? "");
                        const counts = new Map<string, number>();
                        for (const row of rows) {
                            if (row.slug !== slug) continue;
                            counts.set(row.reaction, (counts.get(row.reaction) ?? 0) + 1);
                        }
                        return {
                            results: Array.from(counts.entries()).map(([reaction, count]) => ({
                                reaction,
                                count,
                            })) as T[],
                        };
                    }
                    if (query.includes("WHERE slug = ?1 AND voter_hash = ?2")) {
                        const slug = String(params[0] ?? "");
                        const voterHash = String(params[1] ?? "");
                        return {
                            results: rows
                                .filter((r) => r.slug === slug && r.voter_hash === voterHash)
                                .map((r) => ({ reaction: r.reaction })) as T[],
                        };
                    }
                    return { results: [] };
                },
                async run(): Promise<{ success: boolean }> {
                    if (query.includes("INSERT OR IGNORE INTO article_reaction_votes")) {
                        const [slug, reaction, voter_hash, created_at] = params.map(String);
                        const exists = rows.some(
                            (r) => r.slug === slug && r.reaction === reaction && r.voter_hash === voter_hash,
                        );
                        if (!exists && slug && reaction && voter_hash && created_at) {
                            rows.push({ slug, reaction, voter_hash, created_at });
                        }
                        return { success: true };
                    }
                    if (query.includes("DELETE FROM article_reaction_votes")) {
                        const [slug, reaction, voter_hash] = params.map(String);
                        for (let i = rows.length - 1; i >= 0; i -= 1) {
                            const row = rows[i];
                            if (
                                row &&
                                row.slug === slug &&
                                row.reaction === reaction &&
                                row.voter_hash === voter_hash
                            ) {
                                rows.splice(i, 1);
                            }
                        }
                        return { success: true };
                    }
                    return { success: true };
                },
            };
            return stmt;
        },
    };
}

describe("functions/api/reactions", () => {
    it("returns graceful empty counts on GET when CONTACT_DB is unavailable", async () => {
        const res = await onRequestGet({
            request: new Request("https://sandybridge.io/api/reactions?slug=building_tileforge"),
            env: {},
        });
        expect(res.status).toBe(200);
        const data = (await res.json()) as {
            ok: boolean;
            storageConfigured: boolean;
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(data.ok).toBe(true);
        expect(data.storageConfigured).toBe(false);
        expect(data.counts).toEqual({ helpful: 0, insightful: 0, craft: 0, fire: 0 });
        expect(data.viewerReactions).toEqual([]);
    });

    it("toggles reactions on and off via POST and returns accurate GET counts", async () => {
        const db = createMockD1();
        const env = { CONTACT_DB: db, CONTACT_HASH_SALT: "test-salt" };
        const slug = "the_god_that_didn't_show_up";

        const addRes = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: {
                    Origin: "https://sandybridge.io",
                    "Content-Type": "application/json",
                    "CF-Connecting-IP": "203.0.113.42",
                },
                body: JSON.stringify({ slug, reaction: "craft", action: "add" }),
            }),
            env,
        });
        expect(addRes.status).toBe(200);
        const added = (await addRes.json()) as {
            ok: boolean;
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(added.ok).toBe(true);
        expect(added.counts.craft).toBe(1);
        expect(added.viewerReactions).toEqual(["craft"]);

        const getRes = await onRequestGet({
            request: new Request(`https://sandybridge.io/api/reactions?slug=${encodeURIComponent(slug)}`, {
                headers: { "CF-Connecting-IP": "203.0.113.42" },
            }),
            env,
        });
        expect(getRes.status).toBe(200);
        const fetched = (await getRes.json()) as {
            ok: boolean;
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(fetched.counts.craft).toBe(1);
        expect(fetched.viewerReactions).toEqual(["craft"]);

        const removeRes = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: {
                    Origin: "https://sandybridge.io",
                    "Content-Type": "application/json",
                    "CF-Connecting-IP": "203.0.113.42",
                },
                body: JSON.stringify({ slug, reaction: "craft", action: "remove" }),
            }),
            env,
        });
        expect(removeRes.status).toBe(200);
        const removed = (await removeRes.json()) as {
            ok: boolean;
            counts: Record<string, number>;
            viewerReactions: string[];
        };
        expect(removed.counts.craft).toBe(0);
        expect(removed.viewerReactions).toEqual([]);
    });

    it("returns batched counts for GET ?slugs=...", async () => {
        const db = createMockD1([
            {
                slug: "building_tileforge",
                reaction: "helpful",
                voter_hash: "voter-1",
                created_at: new Date().toISOString(),
            },
            {
                slug: "building_tileforge",
                reaction: "helpful",
                voter_hash: "voter-2",
                created_at: new Date().toISOString(),
            },
            {
                slug: "arch_guide",
                reaction: "fire",
                voter_hash: "voter-1",
                created_at: new Date().toISOString(),
            },
        ]);

        const res = await onRequestGet({
            request: new Request(
                "https://sandybridge.io/api/reactions?slugs=building_tileforge,arch_guide,the_mark",
            ),
            env: { CONTACT_DB: db },
        });
        expect(res.status).toBe(200);
        const data = (await res.json()) as {
            ok: boolean;
            bySlug: Record<string, Record<string, number>>;
        };
        expect(data.ok).toBe(true);
        expect(data.bySlug.building_tileforge?.helpful).toBe(2);
        expect(data.bySlug.arch_guide?.fire).toBe(1);
        expect(data.bySlug.the_mark).toEqual({ helpful: 0, insightful: 0, craft: 0, fire: 0 });
    });

    it("rejects invalid slugs, reactions, actions, origins, and unsupported methods", async () => {
        const db = createMockD1();
        const env = { CONTACT_DB: db };

        const badSlug = await onRequestGet({
            request: new Request("https://sandybridge.io/api/reactions?slug=../etc/passwd"),
            env,
        });
        expect(badSlug.status).toBe(400);

        const badReaction = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: { Origin: "https://sandybridge.io", "Content-Type": "application/json" },
                body: JSON.stringify({ slug: "arch_guide", reaction: "rocket", action: "add" }),
            }),
            env,
        });
        expect(badReaction.status).toBe(400);

        const badOrigin = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: { Origin: "https://evil.example", "Content-Type": "application/json" },
                body: JSON.stringify({ slug: "arch_guide", reaction: "fire", action: "add" }),
            }),
            env,
        });
        expect(badOrigin.status).toBe(403);

        const methodNotAllowed = onRequest();
        expect(methodNotAllowed.status).toBe(405);
    });

    it("enforces the 60 reactions per hour rate limit", async () => {
        const db = createMockD1();
        const env = { CONTACT_DB: db, CONTACT_HASH_SALT: "rate-salt" };

        // Seed one real vote to capture the deterministic voter_hash, then fill to 60 in the last hour.
        const first = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: {
                    Origin: "https://sandybridge.io",
                    "Content-Type": "application/json",
                    "CF-Connecting-IP": "198.51.100.7",
                },
                body: JSON.stringify({ slug: "post-0", reaction: "helpful", action: "add" }),
            }),
            env,
        });
        expect(first.status).toBe(200);
        const voterHash = db.rows[0]!.voter_hash;
        const now = new Date().toISOString();
        for (let i = 1; i < 60; i += 1) {
            db.rows.push({ slug: `post-${i}`, reaction: "helpful", voter_hash: voterHash, created_at: now });
        }

        const limited = await onRequestPost({
            request: new Request("https://sandybridge.io/api/reactions", {
                method: "POST",
                headers: {
                    Origin: "https://sandybridge.io",
                    "Content-Type": "application/json",
                    "CF-Connecting-IP": "198.51.100.7",
                },
                body: JSON.stringify({ slug: "post-61", reaction: "fire", action: "add" }),
            }),
            env,
        });
        expect(limited.status).toBe(429);
        expect(limited.headers.get("Retry-After")).toBe("3600");
    });
});
