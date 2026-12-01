"use client";

import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/markdown";

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
    const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

    useEffect(() => {
        if (headings.length === 0) return;

        let rafId = 0;

        const updateActive = () => {
            const elements = headings
                .map((h) => ({ id: h.id, el: document.getElementById(h.id) }))
                .filter((item): item is { id: string; el: HTMLElement } => item.el !== null);

            if (elements.length === 0) return;

            // If scrolled near the very bottom, highlight the final section
            const nearBottom =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48;
            if (nearBottom) {
                setActiveId(elements[elements.length - 1]!.id);
                return;
            }

            const threshold = 128;
            let current = elements[0]!.id;
            for (const item of elements) {
                if (item.el.getBoundingClientRect().top <= threshold) {
                    current = item.id;
                } else {
                    break;
                }
            }
            setActiveId(current);
        };

        const onScroll = () => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(updateActive);
        };

        updateActive();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll, { passive: true });
        window.addEventListener("hashchange", updateActive);
        return () => {
            cancelAnimationFrame(rafId);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            window.removeEventListener("hashchange", updateActive);
        };
    }, [headings]);

    return (
        <aside className="hidden lg:col-span-4 lg:block" aria-label="Table of contents">
            <div className="sticky top-24 space-y-3 border-l border-border pl-5">
                <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                    On this page
                </p>
                <ul className="space-y-2 text-xs">
                    {headings.map((heading) => {
                        const isActive = heading.id === activeId;
                        return (
                            <li key={heading.id} className={heading.level === 3 ? "pl-3" : ""}>
                                <a
                                    href={`#${heading.id}`}
                                    aria-current={isActive ? "location" : undefined}
                                    className={`block transition-colors ${
                                        isActive ? "font-medium text-accent" : "text-ink-muted hover:text-ink"
                                    }`}
                                >
                                    {heading.text}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </aside>
    );
}
