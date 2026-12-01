"use client";

import { ArrowUpRight, Menu, Moon, Search, Sun, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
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
    const { effectiveTheme, toggleTheme, setCommandPaletteOpen } = usePreferences();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    return (
        <header className="glass-bar sticky top-0 z-40 border-b border-border pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex max-w-[var(--site-max-width)] items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:px-6 md:py-2.5">
                <Link
                    href="/"
                    onClick={(event) => {
                        setMobileMenuOpen(false);
                        if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
                            event.preventDefault();
                            scrollPageToTop();
                        }
                    }}
                    className="group flex min-h-[44px] min-w-0 items-center gap-2.5 text-ink no-underline md:min-h-0"
                >
                    <SandyBridgeMark
                        size={22}
                        className="shrink-0 text-accent transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="truncate font-mono text-[0.95rem] font-medium tracking-[-0.02em] text-ink">
                        {SITE.name}
                    </span>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
                    {SITE.nav.map((item) => {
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
                    <Link
                        href="/contact"
                        aria-current={pathname === "/contact" ? "page" : undefined}
                        className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-[0.84rem] transition-all duration-200 ease-[var(--ease-standard)] ${
                            pathname === "/contact"
                                ? "bg-accent-soft font-medium text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_32%,transparent)]"
                                : "text-ink-muted hover:bg-surface-subtle hover:text-ink"
                        }`}
                    >
                        Contact
                    </Link>
                </nav>

                <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.96] cursor-pointer md:h-8 md:w-auto md:gap-2 md:rounded-[var(--radius-sm)] md:border md:border-border md:bg-surface-subtle/60 md:px-2.5 md:text-xs md:hover:border-border-strong"
                    >
                        <Search className="h-4 w-4 md:h-3.5 md:w-3.5 md:text-ink-muted" aria-hidden="true" />
                        <span className="hidden md:inline">Search</span>
                        <KbdChord keys={["⌘", "K"]} size="xs" className="hidden md:inline-flex" />
                    </button>

                    <button
                        type="button"
                        onClick={toggleTheme}
                        aria-label="Toggle light and dark appearance"
                        className="group relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-all duration-200 hover:bg-surface-subtle hover:text-ink active:scale-[0.94] cursor-pointer md:h-8 md:w-8 md:rounded-[var(--radius-sm)] md:border md:border-border md:bg-surface-subtle/60 md:hover:border-border-strong"
                    >
                        <Sun
                            className={`h-4 w-4 transition-all duration-300 md:h-3.5 md:w-3.5 ${
                                effectiveTheme === "dark"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                        <Moon
                            className={`h-4 w-4 transition-all duration-300 md:h-3.5 md:w-3.5 ${
                                effectiveTheme === "light"
                                    ? "rotate-0 scale-100 opacity-100"
                                    : "pointer-events-none absolute -rotate-90 scale-50 opacity-0"
                            }`}
                            aria-hidden="true"
                        />
                    </button>

                    <button
                        type="button"
                        onClick={() => setMobileMenuOpen((v) => !v)}
                        aria-expanded={mobileMenuOpen}
                        aria-label="Toggle navigation menu"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer md:hidden"
                    >
                        {mobileMenuOpen ? (
                            <X className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        )}
                    </button>
                </div>
            </div>

            {mobileMenuOpen && (
                <nav
                    aria-label="Mobile navigation"
                    className="border-t border-border bg-surface px-4 py-3 md:hidden"
                >
                    <ul className="space-y-1">
                        {[...SITE.nav, { href: "/contact", label: "Contact" }].map((item) => {
                            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        onClick={() => setMobileMenuOpen(false)}
                                        className={`flex min-h-[42px] items-center rounded-[var(--radius-sm)] px-3 text-sm ${
                                            active
                                                ? "bg-accent-soft font-medium text-accent"
                                                : "text-ink-secondary hover:bg-surface-subtle hover:text-ink"
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                        <li className="pt-2 border-t border-border">
                            <a
                                href={SITE.studio.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex min-h-[42px] items-center justify-between rounded-[var(--radius-sm)] px-3 font-mono text-xs text-pine"
                            >
                                <span>M.F. Miller Supply Co.</span>
                                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </a>
                        </li>
                    </ul>
                </nav>
            )}
        </header>
    );
}
