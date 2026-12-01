"use client";

import { ArrowUpRight, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { KbdChord } from "@/components/ui/Kbd";
import { SITE } from "@/lib/site";
import { usePreferences } from "./PreferencesProvider";
import { SandyBridgeMark } from "./SandyBridgeMark";

function scrollPageToTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
}

export function SiteHeader() {
    const pathname = usePathname() || "/";
    const { effectiveTheme, hydrated, toggleTheme, setCommandPaletteOpen } = usePreferences();

    return (
        <header className="glass-bar sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex max-w-[var(--site-max-width)] items-center justify-between gap-2 px-4 py-1.5 sm:gap-4 sm:px-6 md:py-2.5">
                <Link
                    href="/"
                    onClick={(event) => {
                        if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
                            event.preventDefault();
                            scrollPageToTop();
                        }
                    }}
                    className="group flex min-h-[48px] min-w-0 items-center gap-2.5 text-ink no-underline md:min-h-0"
                >
                    <SandyBridgeMark
                        size={23}
                        className="shrink-0 text-accent transition-transform duration-200 group-hover:scale-105 md:h-[22px] md:w-[22px]"
                    />
                    <span className="truncate font-mono text-[0.98rem] font-medium tracking-[-0.02em] text-ink md:text-[0.94rem]">
                        {SITE.name}
                    </span>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                    {[...SITE.nav, { href: "/contact", label: "Contact" }].map((item) => {
                        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                onClick={(event) => {
                                    if (
                                        pathname === item.href &&
                                        !event.metaKey &&
                                        !event.ctrlKey &&
                                        !event.shiftKey
                                    ) {
                                        event.preventDefault();
                                        scrollPageToTop();
                                    }
                                }}
                                className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-[0.84rem] transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.97] ${
                                    active
                                        ? "bg-accent-soft font-medium text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_32%,transparent)]"
                                        : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                                }`}
                            >
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex shrink-0 items-center gap-1 md:gap-2">
                    <a
                        href={SITE.studio.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hidden items-center gap-1 rounded-[var(--radius-sm)] border border-pine-border bg-pine-soft px-2.5 py-1 font-mono text-[0.7rem] text-pine transition-colors hover:border-pine hover:text-ink lg:inline-flex"
                    >
                        <span>Supply Co.</span>
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>

                    <button
                        type="button"
                        onClick={() => setCommandPaletteOpen(true)}
                        aria-label="Open command palette and search"
                        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.95] cursor-pointer md:h-8 md:w-auto md:gap-2 md:rounded-[var(--radius-sm)] md:border md:border-border md:bg-surface-subtle/60 md:px-2.5 md:text-xs md:hover:border-border-strong"
                    >
                        <Search
                            className="h-[19px] w-[19px] md:h-3.5 md:w-3.5 md:text-ink-muted"
                            aria-hidden="true"
                        />
                        <span className="hidden md:inline">Search</span>
                        <span className="hidden md:inline-flex">
                            <KbdChord keys={["⌘", "K"]} size="xs" />
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Toggle light and dark appearance"
                        className="group relative inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.94] cursor-pointer md:h-8 md:w-8 md:rounded-[var(--radius-sm)] md:border md:border-border md:bg-surface-subtle/60 md:hover:border-border-strong"
                    >
                        <Sun
                            className={`h-[19px] w-[19px] transition-all duration-300 ease-[var(--ease-out-expo)] md:h-3.5 md:w-3.5 ${
                                (hydrated ? effectiveTheme : "dark") === "dark"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                        <Moon
                            className={`h-[19px] w-[19px] transition-all duration-300 ease-[var(--ease-out-expo)] md:h-3.5 md:w-3.5 ${
                                (hydrated ? effectiveTheme : "dark") === "light"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute -rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                    </button>
                </div>
            </div>
        </header>
    );
}
