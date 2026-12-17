"use client";

import { useEffect, useRef, useState } from "react";
import {
    ARTICLE_REACTIONS,
    type ArticleReactionCounts,
    type ArticleReactionKey,
    type ArticleReactionsApiResponse,
    EMPTY_REACTION_COUNTS,
} from "@/lib/reactions";

interface ReactionSnapshot {
    counts: ArticleReactionCounts;
    viewerReactions: ArticleReactionKey[];
    storageConfigured: boolean;
}

const DEFAULT_SNAPSHOT: ReactionSnapshot = {
    counts: { ...EMPTY_REACTION_COUNTS },
    viewerReactions: [],
    storageConfigured: true,
};

export function ArticleReactions({ slug }: { slug: string }) {
    const [snapshot, setSnapshot] = useState<ReactionSnapshot>(DEFAULT_SNAPSHOT);
    const [loaded, setLoaded] = useState(false);
    const [statusNote, setStatusNote] = useState<string | null>(null);
    const snapshotRef = useRef<ReactionSnapshot>(DEFAULT_SNAPSHOT);

    useEffect(() => {
        snapshotRef.current = snapshot;
    }, [snapshot]);

    useEffect(() => {
        if (typeof fetch !== "function") {
            return;
        }
        const controller = new AbortController();

        void fetch(`/api/reactions?slug=${encodeURIComponent(slug)}`, {
            headers: { Accept: "application/json" },
            signal: controller.signal,
        })
            .then(async (res) => {
                if (!res.ok) {
                    return { ...DEFAULT_SNAPSHOT, storageConfigured: false };
                }
                const data = (await res.json()) as ArticleReactionsApiResponse;
                if (!data.ok) {
                    return { ...DEFAULT_SNAPSHOT, storageConfigured: false };
                }
                return {
                    counts: { ...EMPTY_REACTION_COUNTS, ...data.counts },
                    viewerReactions: Array.isArray(data.viewerReactions) ? data.viewerReactions : [],
                    storageConfigured: data.storageConfigured !== false,
                };
            })
            .then((next) => {
                if (!controller.signal.aborted) {
                    snapshotRef.current = next;
                    setSnapshot(next);
                    setLoaded(true);
                }
            })
            .catch(() => {
                if (!controller.signal.aborted) {
                    setLoaded(true);
                }
            });

        return () => controller.abort();
    }, [slug]);

    const handleToggle = async (reaction: ArticleReactionKey) => {
        setStatusNote(null);
        const previous = snapshotRef.current;
        const alreadyActive = previous.viewerReactions.includes(reaction);
        const action: "add" | "remove" = alreadyActive ? "remove" : "add";

        const nextViewer =
            action === "add"
                ? alreadyActive
                    ? previous.viewerReactions
                    : [...previous.viewerReactions, reaction]
                : previous.viewerReactions.filter((item) => item !== reaction);

        const delta = action === "add" ? (alreadyActive ? 0 : 1) : alreadyActive ? -1 : 0;

        const optimistic: ReactionSnapshot = {
            counts: {
                ...previous.counts,
                [reaction]: Math.max(0, (previous.counts[reaction] ?? 0) + delta),
            },
            viewerReactions: nextViewer,
            storageConfigured: previous.storageConfigured,
        };

        snapshotRef.current = optimistic;
        setSnapshot(optimistic);

        try {
            const res = await fetch("/api/reactions", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ slug, reaction, action }),
            });
            const payload = (await res.json().catch(() => null)) as ArticleReactionsApiResponse | null;
            if (!res.ok || !payload?.ok) {
                throw new Error(payload?.message || "Could not save reaction right now.");
            }
            const confirmed: ReactionSnapshot = {
                counts: { ...EMPTY_REACTION_COUNTS, ...payload.counts },
                viewerReactions: Array.isArray(payload.viewerReactions) ? payload.viewerReactions : [],
                storageConfigured: payload.storageConfigured !== false,
            };
            snapshotRef.current = confirmed;
            setSnapshot(confirmed);
        } catch (err) {
            snapshotRef.current = previous;
            setSnapshot(previous);
            setStatusNote(err instanceof Error ? err.message : "Could not save reaction right now.");
        }
    };

    const totalReactions = Object.values(snapshot.counts).reduce((sum, count) => sum + count, 0);

    return (
        <section
            id="reactions"
            aria-label="Article reactions"
            data-testid="article-reactions"
            data-no-print="true"
            className="mt-12 scroll-mt-24 border-t border-border pt-8"
        >
            <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="section-kicker">Post Reactions</h2>
                    <span className="font-mono text-[0.7rem] text-ink-muted tabular-nums">
                        {totalReactions > 0
                            ? `${totalReactions} ${totalReactions === 1 ? "reaction" : "reactions"}`
                            : "No account or cookies required"}
                    </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-2.5" role="group" aria-label="React to this post">
                    {ARTICLE_REACTIONS.map((item) => {
                        const isActive = snapshot.viewerReactions.includes(item.key);
                        const count = snapshot.counts[item.key] ?? 0;

                        return (
                            <button
                                key={item.key}
                                type="button"
                                aria-pressed={isActive}
                                aria-label={`${item.label} (${count})`}
                                data-testid={`reaction-btn-${item.key}`}
                                disabled={!loaded}
                                onClick={() => {
                                    void handleToggle(item.key);
                                }}
                                className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 py-2 text-sm transition-all duration-150 ease-[var(--ease-standard)] active:scale-[0.97] cursor-pointer sm:min-h-[40px] ${
                                    isActive
                                        ? "border-accent-border bg-accent-soft text-ink"
                                        : "border-border bg-bg text-ink-secondary hover:border-border-strong hover:text-ink"
                                }`}
                            >
                                <span aria-hidden="true" className="text-base leading-none">
                                    {item.emoji}
                                </span>
                                <span className="font-medium">{item.label}</span>
                                <span
                                    data-testid={`reaction-count-${item.key}`}
                                    className={`font-mono text-xs tabular-nums ${
                                        isActive ? "text-accent" : "text-ink-muted"
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {statusNote ? (
                    <p
                        role="status"
                        data-testid="reaction-status-note"
                        className="mt-3 font-mono text-xs text-accent"
                    >
                        {statusNote}
                    </p>
                ) : null}
            </div>
        </section>
    );
}
