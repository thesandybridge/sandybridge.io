"use client";

import { ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";
import {
    type FontScalePreference,
    type ReadingWidthPreference,
    type ThemePreference,
    usePreferences,
} from "./PreferencesProvider";
import { SandyBridgeMark } from "./SandyBridgeMark";

export function SiteFooter() {
    const pathname = usePathname() || "/";
    const {
        theme,
        fontScale,
        readingWidth,
        blueprint,
        setTheme,
        setFontScale,
        setReadingWidth,
        toggleBlueprint,
        setShortcutsOpen,
    } = usePreferences();

    return (
        <footer className="relative z-10 mt-16 border-t border-border pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:mt-24 md:pb-0">
            <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-12">
                <div className="grid gap-10 md:grid-cols-12">
                    <div className="min-w-0 space-y-3 md:col-span-5">
                        <Link
                            href="/"
                            onClick={(event) => {
                                if (pathname === "/" && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
                                    event.preventDefault();
                                    window.scrollTo({ top: 0, behavior: "smooth" });
                                }
                            }}
                            className="inline-flex items-center gap-2.5 text-ink transition-colors hover:text-accent"
                        >
                            <SandyBridgeMark size={20} className="text-accent" />
                            <span className="font-editorial text-lg font-medium">{SITE.name}</span>
                        </Link>
                        <p className="max-w-sm text-sm leading-relaxed text-ink-secondary">
                            Personal alter-ego, essays, and workshop archive of{" "}
                            <span className="text-ink">{SITE.author}</span> — Founder of{" "}
                            <a
                                href={SITE.studio.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-pine underline decoration-pine-border underline-offset-4 hover:decoration-pine"
                            >
                                {SITE.studio.name}
                            </a>
                        </p>

                        <div className="max-w-sm space-y-2 border-t border-border/80 pt-3.5">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                                <a
                                    href={`mailto:${SITE.email}`}
                                    className="inline-flex min-h-[38px] items-center gap-2 font-mono text-xs text-ink underline decoration-border-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent sm:min-h-0"
                                >
                                    <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                    {SITE.email}
                                </a>
                                <Link
                                    href="/contact"
                                    className="inline-flex min-h-[38px] items-center gap-1 font-mono text-xs text-ink-secondary transition-colors hover:text-ink sm:min-h-0"
                                >
                                    Write a note
                                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                </Link>
                            </div>
                            <p className="text-xs leading-relaxed text-ink-muted">
                                {SITE.location}. Zero analytics scripts, zero cookies, zero tracking.
                            </p>
                        </div>
                    </div>

                    <div className="grid min-w-0 grid-cols-2 gap-6 sm:grid-cols-3 sm:gap-8 md:col-span-7">
                        <div>
                            <h2 className="section-kicker mb-2.5">Notebook</h2>
                            <ul className="space-y-1 text-sm text-ink-secondary">
                                {[
                                    { href: "/blog", label: "Writing" },
                                    { href: "/portfolio", label: "Work Archive" },
                                    { href: "/til", label: "TIL Notes" },
                                    { href: "/now", label: "Now" },
                                    { href: "/uses", label: "Uses" },
                                    { href: "/colophon", label: "Colophon" },
                                ].map((item) => (
                                    <li key={item.href}>
                                        <Link
                                            href={item.href}
                                            className="inline-flex min-h-[36px] items-center hover:text-ink sm:min-h-0"
                                        >
                                            {item.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div>
                            <h2 className="section-kicker mb-2.5">Ecosystem</h2>
                            <ul className="space-y-1 text-sm text-ink-secondary">
                                {SITE.ecosystem.map((prop) => (
                                    <li key={prop.name}>
                                        <a
                                            href={prop.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-[36px] items-center gap-1.5 hover:text-ink sm:min-h-0"
                                        >
                                            <span
                                                className="h-1.5 w-1.5 rounded-full shrink-0"
                                                style={{ backgroundColor: prop.accentVar }}
                                                aria-hidden="true"
                                            />
                                            <span>{prop.name}</span>
                                        </a>
                                    </li>
                                ))}
                                <li className="pt-1 border-t border-border/60">
                                    <a
                                        href="/feed.xml"
                                        className="inline-flex min-h-[36px] items-center font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
                                    >
                                        RSS Feed
                                    </a>
                                    <span className="mx-1.5 text-ink-muted">·</span>
                                    <a
                                        href="/llms.txt"
                                        className="inline-flex min-h-[36px] items-center font-mono text-xs text-ink-muted hover:text-ink sm:min-h-0"
                                    >
                                        llms.txt
                                    </a>
                                </li>
                            </ul>
                        </div>

                        <div className="col-span-2 space-y-2.5 sm:col-span-1">
                            <h2 className="section-kicker">Display</h2>
                            <div className="space-y-2 text-xs">
                                <div
                                    className="flex flex-wrap gap-2 font-mono"
                                    role="group"
                                    aria-label="Appearance theme"
                                >
                                    {(["light", "dark", "system"] as ThemePreference[]).map((option) => (
                                        <button
                                            key={option}
                                            type="button"
                                            onClick={() => setTheme(option)}
                                            aria-pressed={theme === option}
                                            className={`capitalize transition-colors cursor-pointer ${
                                                theme === option
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {option}
                                        </button>
                                    ))}
                                </div>

                                <div
                                    className="flex flex-wrap gap-2 font-mono"
                                    role="group"
                                    aria-label="Text size"
                                >
                                    {(
                                        [
                                            ["default", "100%"],
                                            ["comfortable", "106%"],
                                            ["large", "112%"],
                                        ] as Array<[FontScalePreference, string]>
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setFontScale(value)}
                                            aria-pressed={fontScale === value}
                                            className={`transition-colors cursor-pointer ${
                                                fontScale === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div
                                    className="flex flex-wrap gap-2 font-mono"
                                    role="group"
                                    aria-label="Reading width"
                                >
                                    {(
                                        [
                                            ["standard", "Standard"],
                                            ["wide", "Wide"],
                                        ] as Array<[ReadingWidthPreference, string]>
                                    ).map(([value, label]) => (
                                        <button
                                            key={value}
                                            type="button"
                                            onClick={() => setReadingWidth(value)}
                                            aria-pressed={readingWidth === value}
                                            className={`transition-colors cursor-pointer ${
                                                readingWidth === value
                                                    ? "text-ink underline underline-offset-4"
                                                    : "text-ink-muted hover:text-ink"
                                            }`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>

                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => setShortcutsOpen(true)}
                                        className="font-mono text-ink-muted transition-colors hover:text-accent cursor-pointer"
                                    >
                                        Shortcuts (?)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={toggleBlueprint}
                                        aria-pressed={blueprint}
                                        className="font-mono text-ink-muted transition-colors hover:text-accent cursor-pointer"
                                    >
                                        {blueprint ? "Blueprint: On" : "Blueprint Grid"}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col gap-2 border-t border-border/80 pt-6 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-ink-muted sm:mt-12 sm:flex-row sm:items-center sm:justify-between">
                    <p>
                        &copy; 2011–2026 {SITE.handle} · {SITE.author}
                    </p>
                    <div className="flex items-center gap-4">
                        <a
                            href="https://github.com/thesandybridge"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-ink"
                        >
                            GitHub
                        </a>
                        <a
                            href="https://linkedin.com/in/mattmillerdev"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-ink"
                        >
                            LinkedIn
                        </a>
                        <a
                            href="https://x.com/sandybridge__"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-ink"
                        >
                            X
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
