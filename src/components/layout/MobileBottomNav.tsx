"use client";

import { BookOpen, Code2, Compass, Search, Terminal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePreferences } from "./PreferencesProvider";

const MOBILE_ITEMS = [
    { href: "/", label: "Home", icon: Compass },
    { href: "/blog", label: "Writing", icon: BookOpen },
    { href: "/portfolio", label: "Work", icon: Code2 },
    { href: "/til", label: "TIL", icon: Terminal },
] as const;

export function MobileBottomNav() {
    const pathname = usePathname() || "/";
    const { setCommandPaletteOpen } = usePreferences();

    return (
        <nav
            aria-label="Mobile quick navigation"
            className="glass-bar fixed inset-x-0 bottom-0 z-40 border-t border-border pb-[env(safe-area-inset-bottom)] md:hidden"
        >
            <div className="mx-auto grid max-w-md grid-cols-5 items-center px-2 py-1.5">
                {MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
                    const active =
                        href === "/"
                            ? pathname === "/"
                            : pathname === href || pathname.startsWith(`${href}/`);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={active ? "page" : undefined}
                            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] font-mono text-[0.62rem] transition-colors ${
                                active ? "text-accent" : "text-ink-muted hover:text-ink"
                            }`}
                        >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                            <span>{label}</span>
                        </Link>
                    );
                })}
                <button
                    type="button"
                    onClick={() => setCommandPaletteOpen(true)}
                    aria-label="Open command palette and search"
                    className="flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-[var(--radius-sm)] font-mono text-[0.62rem] text-ink-muted transition-colors hover:text-ink cursor-pointer"
                >
                    <Search className="h-4 w-4" aria-hidden="true" />
                    <span>Search</span>
                </button>
            </div>
        </nav>
    );
}
