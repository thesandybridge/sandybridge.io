"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { TilEntryMeta } from "@/lib/content";

export function TilExplorer({ entries }: { entries: Array<Omit<TilEntryMeta, "rawMarkdown">> }) {
    const [selectedTag, setSelectedTag] = useState<string>("all");

    const tags = useMemo(() => {
        const counts = new Map<string, number>();
        for (const entry of entries) {
            for (const tag of entry.tags) {
                counts.set(tag, (counts.get(tag) ?? 0) + 1);
            }
        }
        return Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    }, [entries]);

    const visible = useMemo(
        () => (selectedTag === "all" ? entries : entries.filter((e) => e.tags.includes(selectedTag))),
        [entries, selectedTag],
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="TIL tags">
                <button
                    type="button"
                    role="tab"
                    aria-selected={selectedTag === "all"}
                    onClick={() => setSelectedTag("all")}
                    className={`rounded-[var(--radius-sm)] border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                        selectedTag === "all"
                            ? "border-accent-border bg-accent-soft text-accent"
                            : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
                    }`}
                >
                    All ({entries.length})
                </button>
                {tags.map(([tag, count]) => {
                    const active = selectedTag === tag;
                    return (
                        <button
                            key={tag}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setSelectedTag(tag)}
                            className={`rounded-[var(--radius-sm)] border px-3 py-1 font-mono text-xs transition-colors cursor-pointer ${
                                active
                                    ? "border-accent-border bg-accent-soft text-accent"
                                    : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
                            }`}
                        >
                            #{tag} ({count})
                        </button>
                    );
                })}
            </div>

            <div className="notebook-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                {visible.map((entry) => (
                    <Link
                        key={entry.slug}
                        href={`/til/${entry.slug}`}
                        className="notebook-cell group flex flex-col gap-2 p-5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 sm:px-6 sm:py-6"
                    >
                        <div className="min-w-0 space-y-1.5">
                            <h2 className="font-editorial text-lg font-semibold text-ink transition-colors group-hover:text-accent sm:text-xl">
                                {entry.title}
                            </h2>
                            {entry.description && (
                                <p className="text-sm text-ink-secondary">{entry.description}</p>
                            )}
                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {entry.tags.map((tag) => (
                                    <span key={tag} className="font-mono text-[0.68rem] text-ink-muted">
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <time dateTime={entry.date} className="shrink-0 font-mono text-xs text-ink-muted">
                            {entry.date}
                        </time>
                    </Link>
                ))}
            </div>
        </div>
    );
}
