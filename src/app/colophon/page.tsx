import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
    title: "Colophon",
    description:
        "How sandybridge.io is designed, built, and hosted as the personal sibling to M.F. Miller Supply Co.",
};

export default function ColophonPage() {
    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="07 / Colophon"
                title="How This Site Is Built"
                description="Design philosophy, static architecture, privacy posture, and the history of sandybridge.io."
                metaLabel="Version"
                metaValue="v3 · Static Edge"
            />

            <div className="notebook-prose">
                <h2>Sibling to M.F. Miller Supply Co.</h2>
                <p>
                    <strong>sandybridge.io</strong> shares its engineering discipline and structural craft
                    with{" "}
                    <a href={SITE.studio.url} target="_blank" rel="noopener noreferrer">
                        M.F. Miller Supply Co.
                    </a>{" "}
                    while keeping its own personal accent (Silicon Amber on deep basalt, paired with warm
                    archival paper in light mode) and an informal, first-person voice.
                </p>

                <h2>Architecture</h2>
                <ul>
                    <li>
                        <strong>Framework:</strong> Next.js 16 App Router configured with{" "}
                        <code>output: &quot;export&quot;</code> for deterministic static HTML.
                    </li>
                    <li>
                        <strong>Styling &amp; Typography:</strong> Tailwind CSS v4 with semantic CSS custom
                        properties and self-hosted <code>Geist Variable</code> and{" "}
                        <code>Geist Mono Variable</code> (zero third-party font requests).
                    </li>
                    <li>
                        <strong>Content Pipeline:</strong> Zod-validated Markdown compiled with{" "}
                        <code>unified</code>, <code>remark-gfm</code>, and dual-theme <code>Shiki</code>{" "}
                        syntax highlighting.
                    </li>
                    <li>
                        <strong>Interactive Demos:</strong> Browser-local Rust/WebAssembly visualizers for{" "}
                        <Link href="/portfolio/sha3-visualizer">SHA-3 (Keccak-f[1600])</Link> and{" "}
                        <Link href="/portfolio/raft-consensus">Raft Consensus</Link>, plus{" "}
                        <Link href="/portfolio/dnd-block-tree">@dnd-block-tree</Link>.
                    </li>
                    <li>
                        <strong>Hosting &amp; Edge:</strong> Cloudflare Pages with minimal Pages Functions for
                        Turnstile-verified correspondence (<code>/api/contact</code>) and Agent Ready Markdown
                        negotiation (<code>Accept: text/markdown</code>, <code>/llms.txt</code>,{" "}
                        <code>/.well-known/api-catalog</code>).
                    </li>
                </ul>

                <h2>Privacy &amp; Restraint</h2>
                <p>
                    No analytics beacons, no third-party tracking scripts, no cookies, no BIOS boot blockers,
                    and no background WebGL overhead. Visitor preferences (theme, text scale, reading width)
                    stay in <code>localStorage</code> on your own machine.
                </p>

                <h2>History</h2>
                <p>
                    Previously built with{" "}
                    <a
                        href="https://github.com/thesandybridge/sandybridge.io-go"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Go + HTMX
                    </a>{" "}
                    on self-hosted Proxmox (v1) and TanStack Start + Bun on Railway (v2), before moving to
                    static Cloudflare Pages (v3) alongside the rest of the M.F. Miller Supply Co. ecosystem.
                </p>

                <h2>License</h2>
                <p>
                    Source code is licensed under the <strong>MIT License</strong>. Essays and written notes
                    are licensed under <strong>CC BY-NC-SA 4.0</strong>. Source is public on{" "}
                    <a
                        href="https://github.com/thesandybridge/sandybridge.io"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        GitHub
                    </a>
                    .
                </p>
            </div>
        </div>
    );
}
