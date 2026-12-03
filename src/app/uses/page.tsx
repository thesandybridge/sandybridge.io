import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata: Metadata = {
    title: "Uses",
    description:
        "Hardware, operating systems, editors, languages, and infrastructure Matt Miller uses daily.",
};

const GROUPS = [
    {
        kicker: "Systems & OS",
        items: [
            {
                name: "macOS (Apple Silicon)",
                detail: "Daily driver for native Apple development (Swift 6, SwiftUI, Metal, Xcode), Rust builds, and studio work.",
            },
            {
                name: "Arch Linux + Hyprland",
                detail: "Minimal Wayland workstation setup with Waybar, Walker, and Mako for Linux hacking and tinkering.",
            },
            {
                name: "Self-Hosted Homelab",
                detail: "UniFi networking, local NAS storage, Proxmox/Docker hosts, and Sentinel for local-first household monitoring.",
            },
        ],
    },
    {
        kicker: "Editor, Terminal & Shell",
        items: [
            {
                name: "Neovim",
                detail: "Custom Lua configuration with lazy.nvim, native LSP (TypeScript, Rust, Go, Lua), Treesitter, Telescope, Harpoon, and Oil.nvim.",
            },
            {
                name: "Ghostty + tmux",
                detail: "GPU-accelerated terminal paired with tmux (Ctrl-a prefix, vim pane navigation, session persistence).",
            },
            {
                name: "CLI Staples",
                detail: "ripgrep, fzf, fd, eza, zoxide, lazygit, and custom Rust utilities.",
            },
            {
                name: "Zen Browser",
                detail: "Firefox-based browser focused on clean UI and low visual noise.",
            },
        ],
    },
    {
        kicker: "Languages & Stack",
        items: [
            {
                name: "Rust",
                detail: "Local-first storage & sync engines, WebAssembly computational crates, HomeKit bridges, and single-binary services (Sentinel).",
            },
            {
                name: "Swift 6",
                detail: "Native iOS, iPadOS, and macOS applications with SwiftUI, UIKit, AppKit, Vision, and Apple Maps Metal.",
            },
            {
                name: "TypeScript & Next.js",
                detail: "Static-first web platforms with React 19, Tailwind CSS v4, Zod contracts, Oxfmt, and Oxlint.",
            },
        ],
    },
    {
        kicker: "Cloud & Infrastructure",
        items: [
            {
                name: "Cloudflare",
                detail: "DNS, Pages static edge hosting, Pages Functions, D1, Turnstile, and Email Routing across the whole ecosystem.",
            },
            {
                name: "ProtonMail",
                detail: "Custom-domain personal and studio correspondence on sandybridge.io.",
            },
            {
                name: "GitHub",
                detail: "Source control, CI verification, and open-source releases under @thesandybridge.",
            },
        ],
    },
];

export default function UsesPage() {
    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="05 / Uses"
                title="Workbench & Daily Stack"
                description="The operating systems, editors, languages, and infrastructure I rely on across M.F. Miller Supply Co. and personal projects."
                metaLabel="Updated"
                metaValue="December 2026"
            />

            <div className="notebook-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                {GROUPS.map((group) => (
                    <section key={group.kicker} className="notebook-cell space-y-4 p-6 sm:p-7">
                        <h2 className="section-kicker">{group.kicker}</h2>
                        <dl className="divide-y divide-border/70">
                            {group.items.map((item) => (
                                <div key={item.name} className="py-3.5 first:pt-0 last:pb-0">
                                    <dt className="font-medium text-ink">{item.name}</dt>
                                    <dd className="mt-1 text-sm leading-relaxed text-ink-secondary">
                                        {item.detail}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>

            <p className="font-mono text-xs text-ink-muted">
                Curious about how this site itself is built?{" "}
                <Link href="/colophon" className="text-accent underline underline-offset-4">
                    Read the colophon →
                </Link>
            </p>
        </div>
    );
}
