"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { usePreferences } from "./PreferencesProvider";

const GO_ROUTES: Record<string, string> = {
    h: "/",
    w: "/blog",
    p: "/portfolio",
    t: "/til",
    n: "/now",
    u: "/uses",
    c: "/contact",
};

function isEditableTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    return (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target.isContentEditable ||
        target.getAttribute("role") === "textbox"
    );
}

let consolePrinted = false;

export function KeyboardNavigation() {
    const router = useRouter();
    const { commandPaletteOpen, shortcutsOpen, setShortcutsOpen, toggleTheme, toggleBlueprint } =
        usePreferences();
    const pendingGoRef = useRef<number | null>(null);

    useEffect(() => {
        if (consolePrinted) return;
        consolePrinted = true;
        console.info(
            "%csandybridge.io %c· @thesandybridge · 0 trackers · 0 cookies · Agent Ready (Accept: text/markdown)\nTip: press ⌘K to search, ? for keyboard shortcuts, or b for the blueprint schematic.",
            "color:#e0a239;font-weight:700;font-family:monospace;",
            "color:#9fa39b;font-family:monospace;",
        );
    }, []);

    useEffect(() => {
        const clearGo = () => {
            if (pendingGoRef.current !== null) {
                window.clearTimeout(pendingGoRef.current);
                pendingGoRef.current = null;
            }
        };

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            if (commandPaletteOpen || isEditableTarget(event.target)) return;

            const key = event.key;

            if (key === "?") {
                event.preventDefault();
                clearGo();
                setShortcutsOpen(!shortcutsOpen);
                return;
            }

            if (shortcutsOpen) {
                return;
            }

            const lower = key.toLowerCase();

            if (pendingGoRef.current !== null) {
                clearGo();
                const dest = GO_ROUTES[lower];
                if (dest) {
                    event.preventDefault();
                    router.push(dest);
                    return;
                }
            }

            if (lower === "g") {
                clearGo();
                pendingGoRef.current = window.setTimeout(() => {
                    pendingGoRef.current = null;
                }, 900);
                return;
            }

            if (lower === "t") {
                event.preventDefault();
                toggleTheme();
                return;
            }

            if (lower === "b") {
                event.preventDefault();
                toggleBlueprint();
            }
        };

        window.addEventListener("keydown", onKeyDown);
        return () => {
            clearGo();
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [commandPaletteOpen, shortcutsOpen, setShortcutsOpen, toggleTheme, toggleBlueprint, router]);

    return null;
}
