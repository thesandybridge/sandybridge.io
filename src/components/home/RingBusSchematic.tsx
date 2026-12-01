"use client";

import Link from "next/link";
import { useState } from "react";

interface BusNode {
    id: string;
    code: string;
    label: string;
    detail: string;
    href: string;
    external?: boolean;
    accent: "amber" | "pine";
}

const NODES: BusNode[] = [
    {
        id: "writing",
        code: "C0 · ESSAYS",
        label: "Writing",
        detail: "Opinions, Rust/WASM architecture, build notes",
        href: "/blog",
        accent: "amber",
    },
    {
        id: "work",
        code: "C1 · ARCHIVE",
        label: "Work & Demos",
        detail: "20 projects + live SHA-3 & Raft WASM engines",
        href: "/portfolio",
        accent: "amber",
    },
    {
        id: "studio",
        code: "C2 · STUDIO",
        label: "Supply Co.",
        detail: "Homeberry, Dispersion & Sentinel at mfmillersupplyco.com",
        href: "https://mfmillersupplyco.com",
        external: true,
        accent: "pine",
    },
    {
        id: "workbench",
        code: "C3 · BENCH",
        label: "Now & Uses",
        detail: "Current focus, macOS + Arch setup, TIL logs",
        href: "/now",
        accent: "amber",
    },
];

export function RingBusSchematic({
    postCount,
    projectCount,
    tilCount,
}: {
    postCount: number;
    projectCount: number;
    tilCount: number;
}) {
    const [activeId, setActiveId] = useState<string>("writing");
    const activeNode = NODES.find((n) => n.id === activeId) ?? NODES[0]!;

    return (
        <figure
            aria-label="Sandy Bridge ring-bus site architecture schematic"
            className="glass-panel relative overflow-hidden rounded-[var(--radius-lg)] p-4 sm:p-5"
        >
            {/* Die plate header */}
            <div className="flex items-center justify-between border-b border-border pb-2.5 font-mono text-[0.65rem] uppercase tracking-[0.12em]">
                <span className="inline-flex items-center gap-1.5 text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    DIE REV 03 · RING BUS
                </span>
                <span className="text-ink-muted">32NM · 2011→2026</span>
            </div>

            {/* Pure-SVG ring-bus diagram + interactive core tiles */}
            <div className="relative my-4">
                <svg
                    viewBox="0 0 360 196"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                >
                    {/* Subtle die blueprint grid */}
                    <defs>
                        <pattern id="die-grid" width="18" height="18" patternUnits="userSpaceOnUse">
                            <path
                                d="M 18 0 L 0 0 0 18"
                                fill="none"
                                stroke="currentColor"
                                strokeOpacity="0.06"
                                strokeWidth="0.75"
                            />
                        </pattern>
                    </defs>
                    <rect width="360" height="196" fill="url(#die-grid)" className="text-ink" />

                    {/* Outer bidirectional ring bus loop */}
                    <rect
                        x="72"
                        y="36"
                        width="216"
                        height="124"
                        rx="20"
                        stroke="var(--accent)"
                        strokeOpacity="0.34"
                        strokeWidth="1.5"
                    />
                    <rect
                        x="80"
                        y="44"
                        width="200"
                        height="108"
                        rx="14"
                        stroke="var(--pine)"
                        strokeOpacity="0.28"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                    />

                    {/* Central System Agent / L3 Shared Bus */}
                    <rect
                        x="146"
                        y="81"
                        width="68"
                        height="34"
                        rx="5"
                        fill="var(--surface)"
                        stroke="var(--border-strong)"
                        strokeWidth="1"
                    />
                    <text
                        x="180"
                        y="96"
                        textAnchor="middle"
                        fill="var(--accent)"
                        fontSize="7.5"
                        fontFamily="var(--font-mono)"
                        letterSpacing="1.2"
                    >
                        RING BUS
                    </text>
                    <text
                        x="180"
                        y="107"
                        textAnchor="middle"
                        fill="var(--ink-muted)"
                        fontSize="6.5"
                        fontFamily="var(--font-mono)"
                    >
                        {postCount}P · {projectCount}W · {tilCount}T
                    </text>

                    {/* Bus taps to the 4 corner cores */}
                    <circle cx="96" cy="54" r="3" fill="var(--accent)" />
                    <circle cx="264" cy="54" r="3" fill="var(--accent)" />
                    <circle cx="96" cy="142" r="3" fill="var(--pine)" />
                    <circle cx="264" cy="142" r="3" fill="var(--accent)" />
                </svg>

                <div className="relative grid grid-cols-2 gap-3 py-2">
                    {NODES.map((node) => {
                        const isActive = node.id === activeId;
                        const isPine = node.accent === "pine";
                        const cardClasses = `group flex flex-col justify-between rounded-[var(--radius-sm)] border p-3 transition-all duration-150 ${
                            isActive
                                ? isPine
                                    ? "border-pine bg-surface shadow-[var(--shadow-subtle)]"
                                    : "border-accent-border bg-surface shadow-[var(--shadow-subtle)]"
                                : "border-border bg-surface/90 hover:border-border-strong"
                        }`;

                        const inner = (
                            <>
                                <div className="flex items-center justify-between gap-1 font-mono text-[0.62rem] uppercase tracking-[0.1em]">
                                    <span className={isPine ? "text-pine" : "text-accent"}>{node.code}</span>
                                    <span className="text-ink-muted">{node.external ? "↗" : "→"}</span>
                                </div>
                                <div className="mt-2 font-editorial text-sm font-semibold text-ink">
                                    {node.label}
                                </div>
                            </>
                        );

                        if (node.external) {
                            return (
                                <a
                                    key={node.id}
                                    href={node.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onMouseEnter={() => setActiveId(node.id)}
                                    onFocus={() => setActiveId(node.id)}
                                    className={cardClasses}
                                >
                                    {inner}
                                </a>
                            );
                        }

                        return (
                            <Link
                                key={node.id}
                                href={node.href}
                                onMouseEnter={() => setActiveId(node.id)}
                                onFocus={() => setActiveId(node.id)}
                                className={cardClasses}
                            >
                                {inner}
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Live telemetry readout strip */}
            <figcaption className="flex items-center justify-between gap-3 border-t border-border pt-2.5 font-mono text-[0.68rem]">
                <span className="truncate text-ink-secondary">{activeNode.detail}</span>
                <span className={`shrink-0 ${activeNode.accent === "pine" ? "text-pine" : "text-accent"}`}>
                    {activeNode.external ? "mfmillersupplyco.com" : activeNode.href}
                </span>
            </figcaption>
        </figure>
    );
}
