"use client";

import dynamic from "next/dynamic";

const Sha3Demo = dynamic(() => import("./Sha3Demo").then((m) => m.Sha3Demo), {
    ssr: false,
    loading: () => (
        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 font-mono text-xs text-ink-muted">
            Loading SHA-3 Rust/WASM engine...
        </div>
    ),
});

const RaftDemo = dynamic(() => import("./RaftDemo").then((m) => m.RaftDemo), {
    ssr: false,
    loading: () => (
        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 font-mono text-xs text-ink-muted">
            Loading Raft Rust/WASM cluster simulator...
        </div>
    ),
});

const DragTreeDemo = dynamic(() => import("./DragTreeDemo").then((m) => m.DragTreeDemo), {
    ssr: false,
    loading: () => (
        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-6 font-mono text-xs text-ink-muted">
            Loading @dnd-block-tree interactive sandbox...
        </div>
    ),
});

export function DemoEmbed({ demoId }: { demoId: "sha3" | "raft" | "drag-tree" }) {
    const label =
        demoId === "sha3"
            ? "Interactive Rust / WebAssembly · Keccak-f[1600] State"
            : demoId === "raft"
              ? "Interactive Rust / WebAssembly · 5-Node Raft Cluster"
              : "Interactive Sandbox · @dnd-block-tree/react";

    return (
        <section className="my-8 overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-surface-subtle/60 px-4 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.11em]">
                <span className="text-accent">{label}</span>
                <span className="text-ink-muted">Runs locally in browser</span>
            </div>
            <div className="p-4 sm:p-5">
                {demoId === "sha3" && <Sha3Demo />}
                {demoId === "raft" && <RaftDemo />}
                {demoId === "drag-tree" && <DragTreeDemo />}
            </div>
        </section>
    );
}
