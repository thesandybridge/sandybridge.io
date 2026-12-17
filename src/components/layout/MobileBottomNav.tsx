"use client";

import { useScrollHideNav, useSwipeToDismiss, useSwipeUpToOpen } from "@mfmiller-supply-co/ui/hooks";
import {
    ArrowRight,
    ArrowUpRight,
    BookOpen,
    Clock,
    Code2,
    Cpu,
    FileCode2,
    Home,
    Mail,
    Menu,
    Search,
    Terminal,
    X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { type FontScalePreference, type ThemePreference, usePreferences } from "./PreferencesProvider";

const PRIMARY_TABS = [
    { href: "/", label: "Home", icon: Home, exact: true },
    { href: "/blog", label: "Writing", icon: BookOpen, exact: false },
    { href: "/portfolio", label: "Work", icon: Code2, exact: false },
    { href: "/til", label: "TIL", icon: Terminal, exact: false },
] as const;

const MORE_LINKS = [
    {
        href: "/now",
        label: "Now",
        description: "What I'm focused on right now",
        icon: Clock,
    },
    {
        href: "/uses",
        label: "Uses",
        description: "Hardware, editors, OS & daily stack",
        icon: Cpu,
    },
    {
        href: "/colophon",
        label: "Colophon",
        description: "How sandybridge.io is designed & built",
        icon: FileCode2,
    },
    {
        href: "/contact",
        label: "Contact",
        description: "Write directly to matt@sandybridge.io",
        icon: Mail,
    },
] as const;

export function MobileBottomNav() {
    const pathname = usePathname() || "/";
    const [sheetOpen, setSheetOpen] = useState(false);
    const { theme, fontScale, setTheme, setFontScale, setCommandPaletteOpen } = usePreferences();

    const navHidden = useScrollHideNav({
        pathname,
        forceVisible: sheetOpen,
    });

    const openSheet = useCallback(() => setSheetOpen(true), []);
    const closeSheet = useCallback(() => setSheetOpen(false), []);

    const swipe = useSwipeToDismiss({
        onDismiss: closeSheet,
        enabled: sheetOpen,
    });
    const dockSwipe = useSwipeUpToOpen({
        onOpen: openSheet,
        enabled: !sheetOpen && !navHidden,
    });

    // Lock background scroll, overscroll-behavior-y, and Escape key while the mobile sheet is open.
    useEffect(() => {
        if (!sheetOpen) {
            return;
        }
        const html = document.documentElement;
        const prevOverflow = document.body.style.overflow;
        const prevHtmlOverscroll = html.style.overscrollBehaviorY;
        const prevBodyOverscroll = document.body.style.overscrollBehaviorY;
        document.body.style.overflow = "hidden";
        html.style.overscrollBehaviorY = "none";
        document.body.style.overscrollBehaviorY = "none";

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                event.preventDefault();
                swipe.dismissAnimated();
            }
        };
        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            html.style.overscrollBehaviorY = prevHtmlOverscroll;
            document.body.style.overscrollBehaviorY = prevBodyOverscroll;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [sheetOpen, swipe]);

    const isMoreActive = MORE_LINKS.some(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );

    return (
        <>
            <nav
                aria-label="Mobile bottom navigation"
                aria-hidden={navHidden || undefined}
                data-testid="mobile-bottom-nav"
                data-scroll-hidden={navHidden ? "true" : "false"}
                className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-1 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] will-change-transform md:hidden ${
                    navHidden ? "translate-y-[calc(100%+1.5rem)] opacity-0" : "translate-y-0 opacity-100"
                }`}
            >
                <div
                    ref={dockSwipe.dockRef}
                    className={`glass-bar mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-[var(--glass-border)] p-1 shadow-[var(--shadow-panel)] ${
                        navHidden ? "pointer-events-none" : "pointer-events-auto"
                    }`}
                >
                    {PRIMARY_TABS.map((tab) => {
                        const Icon = tab.icon;
                        const active = tab.exact
                            ? pathname === tab.href
                            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
                        return (
                            <Link
                                key={tab.href}
                                href={tab.href}
                                aria-current={active ? "page" : undefined}
                                onClick={(event) => {
                                    if (pathname === tab.href) {
                                        event.preventDefault();
                                        const reduced = window.matchMedia(
                                            "(prefers-reduced-motion: reduce)",
                                        ).matches;
                                        window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
                                    }
                                }}
                                className={`relative flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[0.72rem] font-medium transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.94] ${
                                    active
                                        ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
                                        : "text-ink-muted hover:text-ink"
                                }`}
                            >
                                <Icon className="h-[19px] w-[19px] shrink-0" aria-hidden="true" />
                                <span className="truncate leading-none">{tab.label}</span>
                            </Link>
                        );
                    })}

                    <button
                        type="button"
                        onClick={() => (sheetOpen ? swipe.dismissAnimated() : openSheet())}
                        aria-expanded={sheetOpen}
                        aria-haspopup="dialog"
                        data-testid="mobile-more-nav-btn"
                        className={`relative flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 py-1.5 text-[0.72rem] font-medium transition-all duration-200 ease-[var(--ease-standard)] active:scale-[0.94] cursor-pointer ${
                            isMoreActive || sheetOpen
                                ? "bg-accent-soft text-accent shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_28%,transparent)]"
                                : "text-ink-muted hover:text-ink"
                        }`}
                    >
                        <Menu
                            className={`h-[19px] w-[19px] shrink-0 transition-transform duration-200 ${
                                sheetOpen ? "rotate-90 scale-90" : ""
                            }`}
                            aria-hidden="true"
                        />
                        <span className="truncate leading-none">More</span>
                    </button>
                </div>
            </nav>

            {sheetOpen && (
                <div
                    className="fixed inset-0 z-[70] md:hidden"
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${SITE.name} navigation menu`}
                >
                    <div
                        ref={swipe.overlayRef}
                        data-testid="mobile-more-backdrop"
                        className="sb-backdrop-in fixed inset-0 bg-black/55"
                        onClick={swipe.dismissAnimated}
                        aria-hidden="true"
                    />
                    <div
                        ref={swipe.sheetRef}
                        data-testid="mobile-more-sheet"
                        className="sb-sheet-in glass-sheet fixed inset-x-0 bottom-0 z-10 flex max-h-[88dvh] flex-col rounded-t-[24px] pb-[max(1rem,env(safe-area-inset-bottom,0px))] text-ink"
                    >
                        <div
                            ref={swipe.handleRef}
                            data-testid="mobile-more-handle"
                            style={{ touchAction: "none" }}
                            className="shrink-0 cursor-grab select-none active:cursor-grabbing"
                        >
                            <div className="flex justify-center pt-3 pb-1.5" aria-hidden="true">
                                <span className="h-1.5 w-11 rounded-full bg-border-strong" />
                            </div>

                            <div className="flex items-center justify-between border-b border-border px-5 pb-3 pt-1">
                                <div>
                                    <div className="font-mono text-base font-medium text-ink">
                                        {SITE.name}
                                    </div>
                                    <div className="text-xs text-ink-muted">Swipe down to close</div>
                                </div>
                                <button
                                    type="button"
                                    onClick={swipe.dismissAnimated}
                                    aria-label="Close navigation menu"
                                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface-subtle/80 text-ink-muted transition active:scale-95 hover:text-ink cursor-pointer"
                                >
                                    <X className="h-5 w-5" aria-hidden="true" />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={swipe.bodyRef}
                            data-testid="mobile-more-body"
                            className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-5 py-4"
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setSheetOpen(false);
                                    setCommandPaletteOpen(true);
                                }}
                                className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-border-strong bg-bg/70 px-4 text-sm font-medium text-ink transition active:scale-[0.99] hover:border-accent-border cursor-pointer"
                            >
                                <span className="inline-flex items-center gap-3">
                                    <Search className="h-4 w-4 text-accent" aria-hidden="true" />
                                    Search &amp; Commands
                                </span>
                                <ArrowRight className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                            </button>

                            <ul className="divide-y divide-border border-y border-border">
                                {MORE_LINKS.map((item) => {
                                    const Icon = item.icon;
                                    const active =
                                        pathname === item.href || pathname.startsWith(`${item.href}/`);
                                    return (
                                        <li key={item.href}>
                                            <Link
                                                href={item.href}
                                                onClick={() => setSheetOpen(false)}
                                                className={`group flex min-h-[50px] items-center justify-between gap-3 py-2.5 transition-colors duration-150 active:opacity-75 ${
                                                    active ? "text-accent" : "text-ink hover:text-accent"
                                                }`}
                                            >
                                                <div className="flex min-w-0 items-center gap-3.5">
                                                    <Icon
                                                        className={`h-4 w-4 shrink-0 ${
                                                            active
                                                                ? "text-accent"
                                                                : "text-ink-muted group-hover:text-accent"
                                                        }`}
                                                        aria-hidden="true"
                                                    />
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-medium leading-tight">
                                                            {item.label}
                                                        </div>
                                                        <div className="mt-0.5 truncate text-xs text-ink-muted">
                                                            {item.description}
                                                        </div>
                                                    </div>
                                                </div>
                                                <ArrowRight
                                                    className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-accent"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </li>
                                    );
                                })}

                                <li>
                                    <a
                                        href={SITE.studio.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="group flex min-h-[50px] items-center justify-between gap-3 py-2.5 text-pine transition-colors hover:text-ink"
                                    >
                                        <div className="flex min-w-0 items-center gap-3.5">
                                            <span
                                                className="h-2.5 w-2.5 shrink-0 rounded-full bg-pine"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0">
                                                <div className="text-sm font-medium leading-tight">
                                                    {SITE.studio.name}
                                                </div>
                                                <div className="mt-0.5 truncate text-xs text-ink-muted">
                                                    Homeberry, Dispersion &amp; Sentinel
                                                </div>
                                            </div>
                                        </div>
                                        <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    </a>
                                </li>
                            </ul>

                            <div className="space-y-4 pt-1">
                                <div className="space-y-2">
                                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                        Appearance
                                    </p>
                                    <div
                                        className="grid grid-cols-3 gap-2"
                                        role="group"
                                        aria-label="Appearance theme"
                                    >
                                        {(["light", "dark", "system"] as ThemePreference[]).map((option) => (
                                            <button
                                                key={option}
                                                type="button"
                                                onClick={() => setTheme(option)}
                                                aria-pressed={theme === option}
                                                className={`min-h-[44px] rounded-xl border font-mono text-xs capitalize transition-all cursor-pointer ${
                                                    theme === option
                                                        ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "border-border-strong bg-bg/60 text-ink-secondary"
                                                }`}
                                            >
                                                {option}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <p className="font-mono text-xs uppercase tracking-wider text-ink-muted">
                                        Text Size
                                    </p>
                                    <div
                                        className="grid grid-cols-3 gap-2"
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
                                                className={`min-h-[44px] rounded-xl border font-mono text-xs transition-all cursor-pointer ${
                                                    fontScale === value
                                                        ? "border-accent-border bg-accent-fill text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                                                        : "border-border-strong bg-bg/60 text-ink-secondary"
                                                }`}
                                            >
                                                {label}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
