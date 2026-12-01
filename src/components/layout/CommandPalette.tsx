"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Command } from "cmdk";
import {
    ArrowUpRight,
    BookOpen,
    Check,
    Code2,
    Compass,
    Copy,
    FileText,
    Grid3X3,
    Layers,
    Mail,
    Moon,
    Rss,
    Search,
    Sun,
    Terminal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Kbd, KbdChord } from "@/components/ui/Kbd";
import { SITE } from "@/lib/site";
import { usePreferences } from "./PreferencesProvider";

interface SearchRecord {
    id: string;
    kind: "blog" | "portfolio" | "til" | "page";
    title: string;
    description: string;
    href: string;
    tags: string[];
    date?: string;
}

export function CommandPalette() {
    const router = useRouter();
    const {
        commandPaletteOpen,
        setCommandPaletteOpen,
        setShortcutsOpen,
        effectiveTheme,
        toggleTheme,
        blueprint,
        toggleBlueprint,
    } = usePreferences();
    const [records, setRecords] = useState<SearchRecord[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!commandPaletteOpen || records.length > 0) {
            return;
        }
        fetch("/data/search-index.json")
            .then((res) => (res.ok ? res.json() : []))
            .then((data: SearchRecord[]) => {
                if (Array.isArray(data)) {
                    setRecords(data);
                }
            })
            .catch(() => undefined);
    }, [commandPaletteOpen, records.length]);

    const go = (href: string) => {
        setCommandPaletteOpen(false);
        router.push(href);
    };

    const openExternal = (url: string) => {
        setCommandPaletteOpen(false);
        window.open(url, "_blank", "noopener,noreferrer");
    };

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(SITE.email);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            // Fallback silently
        }
    };

    const blogRecords = records.filter((r) => r.kind === "blog");
    const portfolioRecords = records.filter((r) => r.kind === "portfolio");
    const tilRecords = records.filter((r) => r.kind === "til");

    return (
        <Dialog.Root open={commandPaletteOpen} onOpenChange={setCommandPaletteOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]" />
                <Dialog.Content
                    aria-label="Command palette"
                    className="fixed left-1/2 top-[8vh] z-50 w-[calc(100vw-1.5rem)] max-w-[620px] -translate-x-1/2 overflow-hidden rounded-[var(--radius-lg)] border border-border-strong bg-surface shadow-[var(--shadow-panel)] sm:top-[12vh]"
                >
                    <Dialog.Title className="sr-only">Command palette and site search</Dialog.Title>
                    <Dialog.Description className="sr-only">
                        Search essays, projects, TIL notes, ecosystem links, and display controls.
                    </Dialog.Description>
                    <Command label="Command palette" className="flex flex-col">
                        <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
                            <Search className="h-4 w-4 text-accent shrink-0" aria-hidden="true" />
                            <Command.Input
                                autoFocus
                                placeholder="Search essays, work, TILs, or run a command..."
                                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted focus:outline-none"
                            />
                            <Kbd size="xs">Esc</Kbd>
                        </div>

                        <Command.List className="max-h-[60vh] overflow-y-auto p-2">
                            <Command.Empty className="px-4 py-8 text-center font-mono text-xs text-ink-muted">
                                No matching notes, projects, or commands.
                            </Command.Empty>

                            <Command.Group
                                heading="Navigation"
                                className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-ink-muted"
                            >
                                {[
                                    { href: "/", label: "Home", hint: "Identity & overview", icon: Compass },
                                    {
                                        href: "/blog",
                                        label: "Writing",
                                        hint: "Essays & notes",
                                        icon: BookOpen,
                                    },
                                    {
                                        href: "/portfolio",
                                        label: "Work",
                                        hint: "Systems & archive",
                                        icon: Code2,
                                    },
                                    {
                                        href: "/til",
                                        label: "TIL",
                                        hint: "Short technical logs",
                                        icon: Terminal,
                                    },
                                    { href: "/now", label: "Now", hint: "Current focus", icon: FileText },
                                    { href: "/uses", label: "Uses", hint: "Hardware & stack", icon: Layers },
                                    { href: "/contact", label: "Contact", hint: SITE.email, icon: Mail },
                                ].map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <Command.Item
                                            key={item.href}
                                            value={`${item.label} ${item.hint}`}
                                            onSelect={() => go(item.href)}
                                            className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                        >
                                            <span className="flex items-center gap-2.5">
                                                <Icon
                                                    className="h-3.5 w-3.5 text-accent"
                                                    aria-hidden="true"
                                                />
                                                <span>{item.label}</span>
                                            </span>
                                            <span className="font-mono text-[0.7rem] text-ink-muted">
                                                {item.hint}
                                            </span>
                                        </Command.Item>
                                    );
                                })}
                            </Command.Group>

                            <Command.Group
                                heading="M.F. Miller Supply Co. Ecosystem"
                                className="mt-2 border-t border-border/70 pt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-pine"
                            >
                                {SITE.ecosystem.map((prop) => (
                                    <Command.Item
                                        key={prop.name}
                                        value={`${prop.name} ${prop.role} ${prop.displayUrl} supply studio`}
                                        onSelect={() => openExternal(prop.url)}
                                        className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-pine-soft aria-selected:text-ink"
                                    >
                                        <span className="flex items-center gap-2.5">
                                            <span
                                                className="h-2 w-2 rounded-full"
                                                style={{ backgroundColor: prop.accentVar }}
                                            />
                                            <span>{prop.name}</span>
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono text-[0.7rem] text-ink-muted">
                                            {prop.displayUrl}
                                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                        </span>
                                    </Command.Item>
                                ))}
                            </Command.Group>

                            {blogRecords.length > 0 && (
                                <Command.Group
                                    heading="Essays"
                                    className="mt-2 border-t border-border/70 pt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-ink-muted"
                                >
                                    {blogRecords.map((item) => (
                                        <Command.Item
                                            key={item.id}
                                            value={`${item.title} ${item.description} ${item.tags.join(" ")}`}
                                            onSelect={() => go(item.href)}
                                            className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                        >
                                            <span className="truncate">{item.title}</span>
                                            {item.date && (
                                                <span className="shrink-0 font-mono text-[0.7rem] text-ink-muted">
                                                    {item.date}
                                                </span>
                                            )}
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            )}

                            {portfolioRecords.length > 0 && (
                                <Command.Group
                                    heading="Projects"
                                    className="mt-2 border-t border-border/70 pt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-ink-muted"
                                >
                                    {portfolioRecords.map((item) => (
                                        <Command.Item
                                            key={item.id}
                                            value={`${item.title} ${item.description} ${item.tags.join(" ")}`}
                                            onSelect={() => go(item.href)}
                                            className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                        >
                                            <span className="truncate">{item.title}</span>
                                            <span className="shrink-0 font-mono text-[0.7rem] text-ink-muted">
                                                {item.tags.slice(0, 2).join(" · ")}
                                            </span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            )}

                            {tilRecords.length > 0 && (
                                <Command.Group
                                    heading="TIL"
                                    className="mt-2 border-t border-border/70 pt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-ink-muted"
                                >
                                    {tilRecords.map((item) => (
                                        <Command.Item
                                            key={item.id}
                                            value={`til ${item.title} ${item.tags.join(" ")}`}
                                            onSelect={() => go(item.href)}
                                            className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                        >
                                            <span className="truncate">{item.title}</span>
                                            <span className="shrink-0 font-mono text-[0.7rem] text-ink-muted">
                                                {item.tags[0] || "til"}
                                            </span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            )}

                            <Command.Group
                                heading="Commands"
                                className="mt-2 border-t border-border/70 pt-2 [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[0.65rem] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.12em] [&_[cmdk-group-heading]]:text-ink-muted"
                            >
                                <Command.Item
                                    value="toggle theme dark light mode"
                                    onSelect={() => {
                                        toggleTheme();
                                        setCommandPaletteOpen(false);
                                    }}
                                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                >
                                    <span className="flex items-center gap-2.5">
                                        {effectiveTheme === "dark" ? (
                                            <Sun className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        ) : (
                                            <Moon className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        )}
                                        <span>
                                            Switch to{" "}
                                            {effectiveTheme === "dark" ? "Light Paper" : "Dark Basalt"}
                                        </span>
                                    </span>
                                    <span className="font-mono text-[0.7rem] text-ink-muted">theme</span>
                                </Command.Item>

                                <Command.Item
                                    value="blueprint cad grid schematic overlay easter egg"
                                    onSelect={() => {
                                        toggleBlueprint();
                                        setCommandPaletteOpen(false);
                                    }}
                                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Grid3X3 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        <span>
                                            {blueprint
                                                ? "Disable Blueprint Overlay"
                                                : "Enable Blueprint Overlay"}
                                        </span>
                                    </span>
                                    <span className="font-mono text-[0.7rem] text-ink-muted">blueprint</span>
                                </Command.Item>

                                <Command.Item
                                    value="copy email matt@sandybridge.io"
                                    onSelect={() => {
                                        void copyEmail();
                                    }}
                                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                >
                                    <span className="flex items-center gap-2.5">
                                        {copied ? (
                                            <Check className="h-3.5 w-3.5 text-pine" aria-hidden="true" />
                                        ) : (
                                            <Copy className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        )}
                                        <span>
                                            {copied ? "Copied matt@sandybridge.io" : `Copy ${SITE.email}`}
                                        </span>
                                    </span>
                                    <span className="font-mono text-[0.7rem] text-ink-muted">email</span>
                                </Command.Item>

                                <Command.Item
                                    value="keyboard shortcuts help ?"
                                    onSelect={() => {
                                        setCommandPaletteOpen(false);
                                        setShortcutsOpen(true);
                                    }}
                                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Terminal className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        <span>Keyboard Shortcuts</span>
                                    </span>
                                    <Kbd size="xs">?</Kbd>
                                </Command.Item>

                                <Command.Item
                                    value="rss feed xml subscribe"
                                    onSelect={() => openExternal("/feed.xml")}
                                    className="flex cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-sm text-ink-secondary aria-selected:bg-accent-soft aria-selected:text-ink"
                                >
                                    <span className="flex items-center gap-2.5">
                                        <Rss className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        <span>Open RSS Feed</span>
                                    </span>
                                    <span className="font-mono text-[0.7rem] text-ink-muted">/feed.xml</span>
                                </Command.Item>
                            </Command.Group>
                        </Command.List>

                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-subtle/40 px-4 py-2 font-mono text-[0.68rem] text-ink-muted">
                            <div className="flex items-center gap-3">
                                <span className="inline-flex items-center gap-1.5">
                                    <KbdChord keys={["↑", "↓"]} size="xs" />
                                    <span>navigate</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Kbd size="xs">↵</Kbd>
                                    <span>open</span>
                                </span>
                            </div>
                            <span className="inline-flex items-center gap-1.5">
                                <Kbd size="xs">Esc</Kbd>
                                <span>close</span>
                            </span>
                        </div>
                    </Command>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
