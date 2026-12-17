"use client";

import { useEffect, useState } from "react";
import { measureArticleScrollProgress } from "@/lib/article-scroll-progress";
import type { TocHeading } from "@/lib/markdown";

export interface TableOfContentsProps {
    headings: TocHeading[];
    wordCount: number;
    readingTimeMinutes: number;
}

function formatRemainingLong(readingTimeMinutes: number, percent: number): string {
    if (percent >= 98) {
        return "End of post";
    }
    if (percent <= 2) {
        return `${readingTimeMinutes} min read`;
    }
    const remaining = Math.max(1, Math.ceil((readingTimeMinutes * (100 - percent)) / 100));
    return `~${remaining}m left`;
}

/**
 * Bounded sticky desktop Table of Contents rail paired with a live Page Length
 * progress meter (progress bar, word count, section count, remaining time, and active heading).
 */
export function TableOfContents({ headings, wordCount, readingTimeMinutes }: TableOfContentsProps) {
    const [percent, setPercent] = useState(0);
    const [activeHeadingId, setActiveHeadingId] = useState<string | null>(headings[0]?.id ?? null);

    useEffect(() => {
        let rafId: number | null = null;

        const update = () => {
            rafId = null;
            const { percent: nextPercent } = measureArticleScrollProgress();
            setPercent(nextPercent);

            let currentId: string | null = headings[0]?.id ?? null;
            for (const heading of headings) {
                const el = document.getElementById(heading.id);
                if (!el) {
                    continue;
                }
                if (el.getBoundingClientRect().top <= 140) {
                    currentId = heading.id;
                } else {
                    break;
                }
            }
            setActiveHeadingId(currentId);
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = window.requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener("scroll", handleScroll, { passive: true });
        window.addEventListener("resize", handleScroll, { passive: true });
        window.addEventListener("hashchange", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            window.removeEventListener("resize", handleScroll);
            window.removeEventListener("hashchange", handleScroll);
            if (rafId !== null) {
                window.cancelAnimationFrame(rafId);
            }
        };
    }, [headings]);

    const remainingLabel = formatRemainingLong(readingTimeMinutes, percent);

    return (
        <aside className="hidden lg:col-span-4 lg:block" aria-label="Table of contents and reading progress">
            <nav
                aria-label="Table of contents"
                className="sticky top-24 max-h-[calc(100vh-7.5rem)] overflow-y-auto rounded-[var(--radius-md)] border border-border bg-surface p-5"
            >
                <div
                    className="mb-5 border-b border-border pb-4"
                    data-testid="article-length-meter"
                    data-no-print="true"
                >
                    <div className="flex items-baseline justify-between gap-2">
                        <span className="section-kicker">Page Length</span>
                        <span className="font-mono text-[0.7rem] tabular-nums text-ink-secondary">
                            {String(percent).padStart(2, "0")}% · {remainingLabel}
                        </span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Article scroll progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={percent}
                        className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle"
                    >
                        <div
                            style={{ transform: `scaleX(${percent / 100})` }}
                            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent-fill via-accent to-copper transition-transform duration-100 ease-out"
                        />
                    </div>

                    <div className="mt-2 flex items-center justify-between font-mono text-[0.68rem] tabular-nums text-ink-muted">
                        <span>{wordCount.toLocaleString("en-US")} words</span>
                        <span>{headings.length} sections</span>
                    </div>
                </div>

                {headings.length > 0 ? (
                    <>
                        <h2 className="section-kicker mb-3">Contents</h2>
                        <ol className="space-y-1.5 text-xs">
                            {headings.map((h) => {
                                const isActive = activeHeadingId === h.id;
                                return (
                                    <li
                                        key={h.id}
                                        className={[
                                            "border-l-2 pl-2.5 transition-colors",
                                            h.level === 3 ? "ml-2.5" : "",
                                            isActive
                                                ? "border-accent font-medium text-ink"
                                                : "border-transparent text-ink-secondary",
                                        ].join(" ")}
                                    >
                                        <a
                                            href={`#${h.id}`}
                                            aria-current={isActive ? "location" : undefined}
                                            className="block py-0.5 hover:text-accent hover:underline"
                                        >
                                            {h.text}
                                        </a>
                                    </li>
                                );
                            })}
                        </ol>
                    </>
                ) : null}
            </nav>
        </aside>
    );
}
