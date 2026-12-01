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
    const cardClasses = `group flex flex-col justify-between rounded-[var(--radius-sm)] border p-3 transition-all duration-150 ${
        isActive
            ? isPine
                ? "border-pine bg-surface shadow-[var(--shadow-subtle)]"
                : "border-accent-border bg-surface shadow-[var(--shadow-subtle)]"
            : "border-border bg-surface/95 hover:border-border-strong"
    }`;

    const inner = (
        <>
            <div className="flex items-center justify-between gap-1 font-mono text-[0.62rem] uppercase tracking-[0.1em]">
                <span className={isPine ? "text-pine" : "text-accent"}>{node.code}</span>
                <span className="text-ink-muted">{node.external ? "↗" : "→"}</span>
            </div>
            <div className="mt-1.5 font-editorial text-sm font-semibold text-ink">{node.label}</div>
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
            <div className="flex items-center justify-between border-b border-border pb-2.5 font-mono text-[0.65rem] uppercase tracking-[0.12em]">
                <span className="inline-flex items-center gap-1.5 text-accent">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    DIE REV 03 · RING BUS
                </span>
                <span className="text-ink-muted">32NM · 2011→2026</span>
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

                {/* Dedicated Ring-Bus Interconnect Layer (zero overlap) */}
                <div className="relative flex items-center justify-center py-1">
                    <svg
                        viewBox="0 0 360 44"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                        className="h-11 w-full"
                    >
                        {/* Vertical bus taps from top & bottom cores */}
                        <line
                            x1="88"
                            y1="0"
                            x2="88"
                            y2="44"
                            stroke="var(--border-strong)"
                            strokeWidth="1.2"
                        />
                        <line
                            x1="272"
                            y1="0"
                            x2="272"
                            y2="44"
                            stroke="var(--border-strong)"
                            strokeWidth="1.2"
                        />

                        {/* Bidirectional Ring Bus track */}
                        <rect
                            x="32"
                            y="13"
                            width="296"
                            height="18"
                            rx="9"
                            stroke="var(--accent)"
                            strokeOpacity="0.45"
                            strokeWidth="1.3"
                            fill="var(--bg)"
                        />
                        <line
                            x1="44"
                            y1="22"
                            x2="316"
                            y2="22"
                            stroke="var(--pine)"
                            strokeOpacity="0.38"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                        />

                        {/* Bus tap solder nodes */}
                        <circle cx="88" cy="13" r="2.75" fill="var(--accent)" />
                        <circle cx="272" cy="13" r="2.75" fill="var(--accent)" />
                        <circle cx="88" cy="31" r="2.75" fill="var(--pine)" />
                        <circle cx="272" cy="31" r="2.75" fill="var(--accent)" />

                        {/* Central Ring Bus die label */}
                        <rect
                            x="114"
                            y="9"
                            width="132"
                            height="26"
                            rx="5"
                            fill="var(--surface)"
                            stroke="var(--accent-border)"
                            strokeWidth="1"
                        />
                        <text
                            x="180"
                            y="25.5"
                            textAnchor="middle"
                            fill="var(--ink)"
                            fontSize="8.5"
                            fontFamily="var(--font-mono)"
                            letterSpacing="1"
                        >
                            RING BUS · {postCount}P · {projectCount}W · {tilCount}T
                        </text>
                    </svg>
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
