"use client";

import { useEffect, useState } from "react";
import type { TocHeading } from "@/lib/markdown";

export function TableOfContents({ headings }: { headings: TocHeading[] }) {
    const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

    useEffect(() => {
        if (headings.length === 0) return;

        const elements = headings
            .map((h) => document.getElementById(h.id))
            .filter((el): el is HTMLElement => el !== null);

        if (elements.length === 0) return;

        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries
                    .filter((entry) => entry.isIntersecting)
                    .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
                if (visible[0]?.target.id) {
                    setActiveId(visible[0].target.id);
                }
            },
            {
                rootMargin: "-88px 0px -65% 0px",
                threshold: [0, 1],
            },
        );

        for (const el of elements) {
            observer.observe(el);
        }

        return () => observer.disconnect();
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
