"use client";

import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from "react";

export type ThemePreference = "dark" | "light" | "system";
export type FontScalePreference = "default" | "comfortable" | "large";
export type ReadingWidthPreference = "standard" | "wide";

interface StoredPreferences {
    theme: ThemePreference;
    fontScale: FontScalePreference;
    readingWidth: ReadingWidthPreference;
    bookmarkedSlugs: string[];
}

interface PreferencesContextValue {
    theme: ThemePreference;
    effectiveTheme: "dark" | "light";
    fontScale: FontScalePreference;
    readingWidth: ReadingWidthPreference;
    bookmarkedSlugs: string[];
    blueprint: boolean;
    commandPaletteOpen: boolean;
    shortcutsOpen: boolean;
    hydrated: boolean;
    setTheme: (next: ThemePreference) => void;
    toggleTheme: () => void;
    setFontScale: (next: FontScalePreference) => void;
    setReadingWidth: (next: ReadingWidthPreference) => void;
    toggleBookmark: (slug: string) => void;
    toggleBlueprint: () => void;
    setCommandPaletteOpen: (open: boolean) => void;
    setShortcutsOpen: (open: boolean) => void;
}

const STORAGE_KEY = "sandybridge-prefs-v1";
const DEFAULT_PREFS: StoredPreferences = {
    theme: "dark",
    fontScale: "default",
    readingWidth: "standard",
    bookmarkedSlugs: [],
};

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: StoredPreferences = DEFAULT_PREFS;

function readPreferencesSnapshot(): StoredPreferences {
    if (typeof window === "undefined") {
        return DEFAULT_PREFS;
    }
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw === cachedRaw) {
            return cachedSnapshot;
        }
        cachedRaw = raw;
        if (!raw) {
            cachedSnapshot = DEFAULT_PREFS;
            return cachedSnapshot;
        }
        const parsed = JSON.parse(raw) as Partial<StoredPreferences>;
        cachedSnapshot = {
            theme:
                parsed.theme === "dark" || parsed.theme === "light" || parsed.theme === "system"
                    ? parsed.theme
                    : "dark",
            fontScale:
                parsed.fontScale === "default" ||
                parsed.fontScale === "comfortable" ||
                parsed.fontScale === "large"
                    ? parsed.fontScale
                    : "default",
            readingWidth:
                parsed.readingWidth === "standard" || parsed.readingWidth === "wide"
                    ? parsed.readingWidth
                    : "standard",
            bookmarkedSlugs: Array.isArray(parsed.bookmarkedSlugs)
                ? parsed.bookmarkedSlugs.filter((item): item is string => typeof item === "string")
                : [],
        };
        return cachedSnapshot;
    } catch {
        return DEFAULT_PREFS;
    }
}

function writePreferences(next: StoredPreferences): void {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnapshot = next;
    try {
        window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
        // Ignore storage quota errors
    }
    for (const listener of listeners) {
        listener();
    }
}

function subscribePreferences(listener: () => void): () => void {
    listeners.add(listener);
    const onStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) {
            listener();
        }
    };
    window.addEventListener("storage", onStorage);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
    };
}

function resolveTheme(pref: ThemePreference): "dark" | "light" {
    if (pref === "light" || pref === "dark") {
        return pref;
    }
    if (typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: light)").matches) {
        return "light";
    }
    return "dark";
}

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
    const prefs = useSyncExternalStore(subscribePreferences, readPreferencesSnapshot, () => DEFAULT_PREFS);
    const hydrated = useSyncExternalStore(
        () => () => undefined,
        () => true,
        () => false,
    );
    const [blueprint, setBlueprint] = useState(false);
    const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
    const [shortcutsOpen, setShortcutsOpen] = useState(false);

    const effectiveTheme = hydrated ? resolveTheme(prefs.theme) : "dark";

    useEffect(() => {
        const root = document.documentElement;
        root.dataset.theme = effectiveTheme;
        root.dataset.fontScale = prefs.fontScale;
        root.dataset.readingWidth = prefs.readingWidth;
        root.dataset.blueprint = blueprint ? "on" : "off";
    }, [effectiveTheme, prefs.fontScale, prefs.readingWidth, blueprint]);

    useEffect(() => {
        if (prefs.theme !== "system") return;
        const mq = window.matchMedia("(prefers-color-scheme: light)");
        const onChange = () => {
            document.documentElement.dataset.theme = mq.matches ? "light" : "dark";
        };
        mq.addEventListener("change", onChange);
        return () => mq.removeEventListener("change", onChange);
    }, [prefs.theme]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
                event.preventDefault();
                setCommandPaletteOpen((open) => !open);
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, []);

    const setTheme = useCallback((next: ThemePreference) => {
        writePreferences({ ...readPreferencesSnapshot(), theme: next });
    }, []);

    const toggleTheme = useCallback(() => {
        const current = readPreferencesSnapshot();
        const next: ThemePreference = resolveTheme(current.theme) === "dark" ? "light" : "dark";
        writePreferences({ ...current, theme: next });
    }, []);

    const setFontScale = useCallback((next: FontScalePreference) => {
        writePreferences({ ...readPreferencesSnapshot(), fontScale: next });
    }, []);

    const setReadingWidth = useCallback((next: ReadingWidthPreference) => {
        writePreferences({ ...readPreferencesSnapshot(), readingWidth: next });
    }, []);

    const toggleBookmark = useCallback((slug: string) => {
        const current = readPreferencesSnapshot();
        const exists = current.bookmarkedSlugs.includes(slug);
        const nextSlugs = exists
            ? current.bookmarkedSlugs.filter((item) => item !== slug)
            : [...current.bookmarkedSlugs, slug];
        writePreferences({ ...current, bookmarkedSlugs: nextSlugs });
    }, []);

    const toggleBlueprint = useCallback(() => setBlueprint((prev) => !prev), []);

    return (
        <PreferencesContext.Provider
            value={{
                theme: prefs.theme,
                effectiveTheme,
                fontScale: prefs.fontScale,
                readingWidth: prefs.readingWidth,
                bookmarkedSlugs: prefs.bookmarkedSlugs,
                blueprint,
                commandPaletteOpen,
                shortcutsOpen,
                hydrated,
                setTheme,
                toggleTheme,
                setFontScale,
                setReadingWidth,
                toggleBookmark,
                toggleBlueprint,
                setCommandPaletteOpen,
                setShortcutsOpen,
            }}
        >
            {children}
        </PreferencesContext.Provider>
    );
}

export function usePreferences(): PreferencesContextValue {
    const ctx = useContext(PreferencesContext);
    if (!ctx) {
        throw new Error("usePreferences must be used within PreferencesProvider");
    }
    return ctx;
}
