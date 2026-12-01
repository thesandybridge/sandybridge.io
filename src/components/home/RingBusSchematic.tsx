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

const TOP_NODES: BusNode[] = [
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
];

const BOTTOM_NODES: BusNode[] = [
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

const ALL_NODES = [...TOP_NODES, ...BOTTOM_NODES];

function CoreTile({
    node,
    isActive,
    onActivate,
}: {
    node: BusNode;
    isActive: boolean;
    onActivate: (id: string) => void;
}) {
    const isPine = node.accent === "pine";
    const cardClasses = `group flex min-w-0 flex-col justify-between rounded-[var(--radius-sm)] border p-2.5 sm:p-3 transition-all duration-150 ${
        isActive
            ? isPine
                ? "border-pine bg-surface shadow-[var(--shadow-subtle)]"
                : "border-accent-border bg-surface shadow-[var(--shadow-subtle)]"
            : "border-border bg-surface/95 hover:border-border-strong"
    }`;

    const inner = (
        <>
            <div className="flex min-w-0 items-center justify-between gap-1 font-mono text-[0.58rem] uppercase tracking-[0.08em] sm:text-[0.62rem] sm:tracking-[0.1em]">
                <span className={`truncate ${isPine ? "text-pine" : "text-accent"}`}>{node.code}</span>
                <span className="shrink-0 text-ink-muted">{node.external ? "↗" : "→"}</span>
            </div>
            <div className="mt-1.5 truncate font-editorial text-[0.82rem] font-semibold text-ink sm:text-sm">
                {node.label}
            </div>
        </>
    );

    if (node.external) {
        return (
            <a
                href={node.href}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => onActivate(node.id)}
                onFocus={() => onActivate(node.id)}
                className={cardClasses}
            >
                {inner}
            </a>
        );
    }

    return (
        <Link
            href={node.href}
            onMouseEnter={() => onActivate(node.id)}
            onFocus={() => onActivate(node.id)}
            className={cardClasses}
        >
            {inner}
        </Link>
    );
}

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
    const activeNode = ALL_NODES.find((n) => n.id === activeId) ?? ALL_NODES[0]!;

    return (
        <figure
            aria-label="Sandy Bridge ring-bus site architecture schematic"
            className="glass-panel relative overflow-hidden rounded-[var(--radius-lg)] p-4 sm:p-5"
        >
            {/* Die plate header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] sm:text-[0.65rem] sm:tracking-[0.12em]">
                <span className="inline-flex min-w-0 items-center gap-1.5 text-accent">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                    <span className="truncate">DIE REV 03 · RING BUS</span>
                </span>
                <span className="shrink-0 text-ink-muted">32NM · 2011→2026</span>
            </div>

            {/* Clean non-overlapping 3-tier silicon topology: Top Cores -> Ring Bus -> Bottom Cores */}
            <div className="my-4 space-y-0">
                <div className="grid grid-cols-2 gap-3">
                    {TOP_NODES.map((node) => (
                        <CoreTile
                            key={node.id}
                            node={node}
                            isActive={node.id === activeId}
                            onActivate={setActiveId}
                        />
                    ))}
                </div>

                {/* Dedicated Ring-Bus Interconnect Layer (auto-sized HTML pill over SVG bus tracks) */}
                <div className="relative flex h-12 items-center justify-center">
                    <svg
                        viewBox="0 0 360 48"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                        {/* Vertical bus taps from top & bottom cores */}
                        <line
                            x1="88"
                            y1="0"
                            x2="88"
                            y2="48"
                            stroke="var(--border-strong)"
                            strokeWidth="1.2"
                        />
                        <line
                            x1="272"
                            y1="0"
                            x2="272"
                            y2="48"
                            stroke="var(--border-strong)"
                            strokeWidth="1.2"
                        />

                        {/* Bidirectional Ring Bus track */}
                        <rect
                            x="16"
                            y="14"
                            width="328"
                            height="20"
                            rx="10"
                            stroke="var(--accent)"
                            strokeOpacity="0.45"
                            strokeWidth="1.3"
                            fill="var(--bg)"
                        />
                        <line
                            x1="30"
                            y1="24"
                            x2="330"
                            y2="24"
                            stroke="var(--pine)"
                            strokeOpacity="0.38"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                        />

                        {/* Bus tap solder nodes */}
                        <circle cx="88" cy="14" r="2.75" fill="var(--accent)" />
                        <circle cx="272" cy="14" r="2.75" fill="var(--accent)" />
                        <circle cx="88" cy="34" r="2.75" fill="var(--pine)" />
                        <circle cx="272" cy="34" r="2.75" fill="var(--accent)" />
                    </svg>

                    <span className="relative z-10 inline-flex max-w-full items-center gap-1.5 whitespace-nowrap rounded-[5px] border border-accent-border bg-surface px-2.5 py-0.5 font-mono text-[0.6rem] tracking-[0.06em] text-ink shadow-[var(--shadow-subtle)] sm:px-3 sm:py-1 sm:text-[0.65rem] sm:tracking-[0.08em]">
                        <span className="text-accent">RING BUS</span>
                        <span className="text-ink-muted">·</span>
                        <span>
                            {postCount}P · {projectCount}W · {tilCount}T
                        </span>
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    {BOTTOM_NODES.map((node) => (
                        <CoreTile
                            key={node.id}
                            node={node}
                            isActive={node.id === activeId}
                            onActivate={setActiveId}
                        />
                    ))}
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
