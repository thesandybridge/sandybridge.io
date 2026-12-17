interface D1PreparedStatement {
    bind: (...values: unknown[]) => D1PreparedStatement;
    first: <T = Record<string, unknown>>() => Promise<T | null>;
    all: <T = Record<string, unknown>>() => Promise<{ results?: T[] }>;
    run: () => Promise<{ success: boolean }>;
}

interface D1Database {
    prepare: (query: string) => D1PreparedStatement;
}

interface Env {
    CONTACT_DB?: D1Database;
    CONTACT_ALLOWED_ORIGINS?: string;
    CONTACT_HASH_SALT?: string;
}

interface PagesContext {
    request: Request;
    env: Env;
}

type ReactionKey = "helpful" | "insightful" | "craft" | "fire";

const VALID_REACTIONS: readonly ReactionKey[] = ["helpful", "insightful", "craft", "fire"] as const;
const VALID_REACTION_SET = new Set<string>(VALID_REACTIONS);
// Supports sandybridge.io slugs including hyphens, underscores, and apostrophes (e.g. the_god_that_didn't_show_up).
const SLUG_REGEX = /^[a-z0-9_'-]{1,120}$/i;
const MAX_BATCH_SLUGS = 50;
const MAX_BODY_BYTES = 1_024;
const RATE_LIMIT_PER_HOUR = 60;

function emptyCounts(): Record<ReactionKey, number> {
    return {
        helpful: 0,
        insightful: 0,
        craft: 0,
        fire: 0,
    };
}

function jsonResponse(
    body: Record<string, unknown>,
    status: number,
    extraHeaders?: Record<string, string>,
): Response {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            ...extraHeaders,
        },
    });
}

function isOriginAllowed(origin: string | null, env: Env): boolean {
    if (!origin) {
        return true;
    }
    if (origin.startsWith("http://127.0.0.1:") || origin.startsWith("http://localhost:")) {
        return true;
    }
    if (/^https:\/\/[a-z0-9-]+\.sandybridge-io\.pages\.dev$/i.test(origin)) {
        return true;
    }
    const allowed = (
        env.CONTACT_ALLOWED_ORIGINS ||
        "https://sandybridge-io.pages.dev,https://sandybridge.io,https://www.sandybridge.io"
    )
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    return allowed.includes(origin);
}

async function sha256Hex(input: string): Promise<string> {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
}

async function computeVoterHash(request: Request, env: Env): Promise<string> {
    const clientIp = request.headers.get("CF-Connecting-IP") || "unknown";
    const salt = env.CONTACT_HASH_SALT || "sandybridge-io-v3";
    return sha256Hex(`${salt}:reactions:${clientIp}`);
}

async function readArticleReactions(
    db: D1Database,
    slug: string,
    voterHash: string,
): Promise<{ counts: Record<ReactionKey, number>; viewerReactions: ReactionKey[] }> {
    const counts = emptyCounts();
    const [countResult, viewerResult] = await Promise.all([
        db
            .prepare(
                "SELECT reaction, COUNT(*) AS count FROM article_reaction_votes WHERE slug = ?1 GROUP BY reaction",
            )
            .bind(slug)
            .all<{ reaction: string; count: number }>(),
        db
            .prepare("SELECT reaction FROM article_reaction_votes WHERE slug = ?1 AND voter_hash = ?2")
            .bind(slug, voterHash)
            .all<{ reaction: string }>(),
    ]);

    for (const row of countResult.results ?? []) {
        if (VALID_REACTION_SET.has(row.reaction)) {
            counts[row.reaction as ReactionKey] = Number(row.count) || 0;
        }
    }

    const viewerReactions: ReactionKey[] = [];
    for (const row of viewerResult.results ?? []) {
        if (VALID_REACTION_SET.has(row.reaction)) {
            viewerReactions.push(row.reaction as ReactionKey);
        }
    }

    return { counts, viewerReactions };
}

async function readBatchArticleReactions(
    db: D1Database,
    slugs: string[],
): Promise<Record<string, Record<ReactionKey, number>>> {
    const bySlug: Record<string, Record<ReactionKey, number>> = {};
    for (const slug of slugs) {
        bySlug[slug] = emptyCounts();
    }
    if (slugs.length === 0) {
        return bySlug;
    }

    const placeholders = slugs.map((_, idx) => `?${idx + 1}`).join(", ");
    const result = await db
        .prepare(
            `SELECT slug, reaction, COUNT(*) AS count FROM article_reaction_votes WHERE slug IN (${placeholders}) GROUP BY slug, reaction`,
        )
        .bind(...slugs)
        .all<{ slug: string; reaction: string; count: number }>();

    for (const row of result.results ?? []) {
        const entry = bySlug[row.slug];
        if (entry && VALID_REACTION_SET.has(row.reaction)) {
            entry[row.reaction as ReactionKey] = Number(row.count) || 0;
        }
    }

    return bySlug;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
    const { request, env } = context;
    const url = new URL(request.url);
    const rawSlugs = url.searchParams.get("slugs");

    if (rawSlugs !== null) {
        const slugs = Array.from(
            new Set(
                rawSlugs
                    .split(",")
                    .map((s) => s.trim())
                    .filter((s) => SLUG_REGEX.test(s)),
            ),
        ).slice(0, MAX_BATCH_SLUGS);

        if (slugs.length === 0) {
            return jsonResponse({ ok: false, message: "At least one valid article slug is required." }, 400);
        }

        if (!env.CONTACT_DB) {
            const bySlug: Record<string, Record<ReactionKey, number>> = {};
            for (const slug of slugs) {
                bySlug[slug] = emptyCounts();
            }
            return jsonResponse({ ok: true, bySlug, storageConfigured: false }, 200);
        }

        try {
            const bySlug = await readBatchArticleReactions(env.CONTACT_DB, slugs);
            return jsonResponse({ ok: true, bySlug, storageConfigured: true }, 200);
        } catch {
            return jsonResponse(
                { ok: false, bySlug: {}, message: "Reactions are temporarily unavailable." },
                503,
            );
        }
    }

    const slug = (url.searchParams.get("slug") ?? "").trim();

    if (!SLUG_REGEX.test(slug)) {
        return jsonResponse({ ok: false, message: "Valid article slug is required." }, 400);
    }

    if (!env.CONTACT_DB) {
        return jsonResponse(
            {
                ok: true,
                slug,
                counts: emptyCounts(),
                viewerReactions: [],
                storageConfigured: false,
            },
            200,
        );
    }

    try {
        const voterHash = await computeVoterHash(request, env);
        const { counts, viewerReactions } = await readArticleReactions(env.CONTACT_DB, slug, voterHash);
        return jsonResponse(
            {
                ok: true,
                slug,
                counts,
                viewerReactions,
                storageConfigured: true,
            },
            200,
        );
    } catch {
        return jsonResponse(
            {
                ok: false,
                slug,
                counts: emptyCounts(),
                viewerReactions: [],
                message: "Reactions are temporarily unavailable.",
            },
            503,
        );
    }
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
    const { request, env } = context;
    const origin = request.headers.get("Origin");

    if (!isOriginAllowed(origin, env)) {
        return jsonResponse({ ok: false, message: "Origin not permitted." }, 403);
    }

    const contentType = request.headers.get("Content-Type") || "";
    if (!contentType.toLowerCase().includes("application/json")) {
        return jsonResponse({ ok: false, message: "Expected application/json payload." }, 415);
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
        return jsonResponse({ ok: false, message: "Request exceeds maximum size." }, 413);
    }

    let parsed: Record<string, unknown>;
    try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
    } catch {
        return jsonResponse({ ok: false, message: "Malformed JSON request." }, 400);
    }

    const slug = typeof parsed.slug === "string" ? parsed.slug.trim() : "";
    const reaction = typeof parsed.reaction === "string" ? parsed.reaction.trim() : "";
    const action = typeof parsed.action === "string" ? parsed.action.trim() : "";

    if (!SLUG_REGEX.test(slug)) {
        return jsonResponse({ ok: false, message: "Valid article slug is required." }, 400);
    }
    if (!VALID_REACTION_SET.has(reaction)) {
        return jsonResponse({ ok: false, message: "Unsupported reaction type." }, 400);
    }
    if (action !== "add" && action !== "remove") {
        return jsonResponse({ ok: false, message: "Action must be 'add' or 'remove'." }, 400);
    }

    if (!env.CONTACT_DB) {
        return jsonResponse(
            {
                ok: false,
                slug,
                counts: emptyCounts(),
                viewerReactions: [],
                storageConfigured: false,
                message: "Reactions storage is not configured in this environment.",
            },
            503,
        );
    }

    try {
        const voterHash = await computeVoterHash(request, env);

        if (action === "add") {
            const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
            const rateRow = await env.CONTACT_DB.prepare(
                "SELECT COUNT(*) AS count FROM article_reaction_votes WHERE voter_hash = ?1 AND created_at >= ?2",
            )
                .bind(voterHash, oneHourAgo)
                .first<{ count: number }>();

            if ((rateRow?.count ?? 0) >= RATE_LIMIT_PER_HOUR) {
                return jsonResponse(
                    {
                        ok: false,
                        slug,
                        message: "Too many reactions from this network recently. Please try again later.",
                    },
                    429,
                    { "Retry-After": "3600" },
                );
            }

            const now = new Date().toISOString();
            await env.CONTACT_DB.prepare(
                `INSERT OR IGNORE INTO article_reaction_votes (slug, reaction, voter_hash, created_at)
                 VALUES (?1, ?2, ?3, ?4)`,
            )
                .bind(slug, reaction, voterHash, now)
                .run();
        } else {
            await env.CONTACT_DB.prepare(
                "DELETE FROM article_reaction_votes WHERE slug = ?1 AND reaction = ?2 AND voter_hash = ?3",
            )
                .bind(slug, reaction, voterHash)
                .run();
        }

        const { counts, viewerReactions } = await readArticleReactions(env.CONTACT_DB, slug, voterHash);
        return jsonResponse(
            {
                ok: true,
                slug,
                counts,
                viewerReactions,
                storageConfigured: true,
            },
            200,
        );
    } catch {
        return jsonResponse(
            {
                ok: false,
                slug,
                counts: emptyCounts(),
                viewerReactions: [],
                message: "Could not save reaction right now.",
            },
            503,
        );
    }
}

export function onRequest(): Response {
    return jsonResponse({ ok: false, message: "Method not allowed." }, 405, { Allow: "GET, POST" });
}
