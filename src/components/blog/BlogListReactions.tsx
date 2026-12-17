"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
    ARTICLE_REACTIONS,
    type ArticleReactionCounts,
    type ArticleReactionsBatchApiResponse,
} from "@/lib/reactions";

const BlogListReactionsContext = createContext<Record<string, ArticleReactionCounts>>({});

/**
 * Fetches batched cookie-free reaction totals once for the `/blog` index while
 * keeping the page itself statically rendered as an RSC.
 */
export function BlogListReactionsProvider({
    slugs,
    children,
}: {
    slugs: string[];
    children: React.ReactNode;
}) {
    const [reactionsBySlug, setReactionsBySlug] = useState<Record<string, ArticleReactionCounts>>({});
    const slugsParam = useMemo(() => slugs.join(","), [slugs]);

    useEffect(() => {
        if (!slugsParam || typeof fetch !== "function") {
            return;
        }
        const controller = new AbortController();
        void fetch(`/api/reactions?slugs=${encodeURIComponent(slugsParam)}`, {
            headers: { Accept: "application/json" },
            signal: controller.signal,
        })
            .then((res) => (res.ok ? (res.json() as Promise<ArticleReactionsBatchApiResponse>) : null))
            .then((payload) => {
                if (payload?.ok && payload.bySlug && !controller.signal.aborted) {
                    setReactionsBySlug(payload.bySlug);
                }
            })
            .catch(() => {
                // Non-critical enhancement; ignore network or abort failures.
            });

        return () => controller.abort();
    }, [slugsParam]);

    return (
        <BlogListReactionsContext.Provider value={reactionsBySlug}>
            {children}
        </BlogListReactionsContext.Provider>
    );
}

export function BlogListReactionPills({ slug, title }: { slug: string; title: string }) {
    const reactionsBySlug = useContext(BlogListReactionsContext);
    const counts = reactionsBySlug[slug];
    if (!counts) {
        return null;
    }

    const activeReactions = ARTICLE_REACTIONS.filter((item) => (counts[item.key] ?? 0) > 0);
    if (activeReactions.length === 0) {
        return null;
    }

    return (
        <Link
            href={`/blog/${encodeURIComponent(slug)}#reactions`}
            aria-label={`Reactions for ${title}`}
            data-testid={`listing-reactions-${slug}`}
            className="inline-flex flex-wrap items-center gap-1.5"
        >
            {activeReactions.map((item) => (
                <span
                    key={item.key}
                    title={item.label}
                    className="inline-flex items-center gap-1 rounded-lg border border-border bg-bg px-2 py-0.5 font-mono text-[0.7rem] text-ink-secondary tabular-nums transition-colors hover:border-border-strong hover:text-ink"
                >
                    <span aria-hidden="true" className="text-xs leading-none">
                        {item.emoji}
                    </span>
                    <span>{counts[item.key]}</span>
                </span>
            ))}
        </Link>
    );
}
