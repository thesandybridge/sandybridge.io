"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { PortfolioItemMeta } from "@/lib/content";

type CategoryFilter = "all" | PortfolioItemMeta["category"];

const CATEGORY_LABELS: Array<{ id: CategoryFilter; label: string }> = [
    { id: "all", label: "All" },
    { id: "systems", label: "Systems" },
    { id: "cli", label: "CLI Tools" },
    { id: "web", label: "Web & Desktop" },
    { id: "library", label: "Libraries" },
    { id: "visualization", label: "Visualization" },
];

export function PortfolioExplorer({ items }: { items: Array<Omit<PortfolioItemMeta, "rawMarkdown">> }) {
    const [activeCategory, setActiveCategory] = useState<CategoryFilter>("all");

    const counts = useMemo(() => {
        const map: Record<CategoryFilter, number> = {
            all: items.length,
            systems: 0,
            cli: 0,
            web: 0,
            library: 0,
            visualization: 0,
        };
        for (const item of items) {
            map[item.category] += 1;
        }
        return map;
    }, [items]);

    const filtered = useMemo(
        () => (activeCategory === "all" ? items : items.filter((item) => item.category === activeCategory)),
        [items, activeCategory],
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Project categories">
                {CATEGORY_LABELS.map(({ id, label }) => {
                    const count = counts[id];
                    if (id !== "all" && count === 0) return null;
                    const active = activeCategory === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setActiveCategory(id)}
                            className={`inline-flex items-center gap-2 rounded-[var(--radius-sm)] border px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                                active
                                    ? "border-accent-border bg-accent-soft text-accent"
                                    : "border-border bg-surface text-ink-muted hover:border-border-strong hover:text-ink"
                            }`}
                        >
                            <span>{label}</span>
                            <span className="text-[0.68rem] opacity-75">{count}</span>
                        </button>
                    );
                })}
            </div>

            <div className="notebook-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                {filtered.map((item) => (
                    <article
                        key={item.slug}
                        className="notebook-cell group flex flex-col justify-between p-6 sm:p-7"
                    >
                        <div className="space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.11em]">
                                <span className="text-ink-muted">
                                    {item.category} · {item.date.slice(0, 4)}
                                </span>
                                <div className="flex items-center gap-2">
                                    {item.hasDemo && (
                                        <span className="inline-flex items-center gap-1 rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-accent">
                                            <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                            Live Demo
                                        </span>
                                    )}
                                    {item.work && (
                                        <span className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 text-ink-muted">
                                            Work
                                        </span>
                                    )}
                                    {item.archived && (
                                        <span className="rounded border border-border bg-surface-subtle px-1.5 py-0.5 text-ink-muted">
                                            Archived
                                        </span>
                                    )}
                                </div>
                            </div>

                            {item.image && (
                                <Link
                                    href={`/portfolio/${item.slug}`}
                                    className="block overflow-hidden rounded-[var(--radius-sm)] border border-border bg-bg"
                                >
                                    <img
                                        src={`/assets/portfolio/${item.image}`}
                                        alt={item.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="aspect-[16/9] w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
                                    />
                                </Link>
                            )}

                            <div>
                                <h2 className="font-editorial text-xl font-semibold text-ink sm:text-[1.3rem]">
                                    <Link
                                        href={`/portfolio/${item.slug}`}
                                        className="transition-colors hover:text-accent"
                                    >
                                        {item.title}
                                    </Link>
                                </h2>
                                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                                    {item.description}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3.5">
                            <div className="flex flex-wrap gap-1.5">
                                {item.tags.slice(0, 4).map((tag) => (
                                    <span
                                        key={tag}
                                        className="rounded border border-border bg-surface-subtle/80 px-2 py-0.5 font-mono text-[0.68rem] text-ink-muted"
                                    >
                                        {tag}
                                    </span>
                                ))}
                            </div>

                            <div className="flex items-center gap-3 font-mono text-xs">
                                {item.github && (
                                    <a
                                        href={item.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-ink-muted transition-colors hover:text-ink"
                                    >
                                        Source
                                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                    </a>
                                )}
                                <Link
                                    href={`/portfolio/${item.slug}`}
                                    className="text-accent transition-colors hover:underline underline-offset-4"
                                >
                                    Details →
                                </Link>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
        </div>
    );
}
