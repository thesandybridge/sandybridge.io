"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { Kbd, KbdChord } from "@/components/ui/Kbd";
import { usePreferences } from "./PreferencesProvider";

const NAV_CHORDS = [
    { keys: ["g", "h"], label: "Go to Home" },
    { keys: ["g", "w"], label: "Go to Writing" },
    { keys: ["g", "p"], label: "Go to Work Archive" },
    { keys: ["g", "t"], label: "Go to TIL Notes" },
    { keys: ["g", "n"], label: "Go to /now" },
    { keys: ["g", "u"], label: "Go to /uses" },
    { keys: ["g", "c"], label: "Go to Contact" },
];

const UTILITY_SHORTCUTS = [
    { keys: ["⌘", "K"], label: "Open Command Palette & Search" },
    { keys: ["?"], label: "Toggle Keyboard Shortcuts" },
    { keys: ["t"], label: "Toggle Dark / Light Theme" },
    { keys: ["b"], label: "Toggle Blueprint Schematic Grid" },
];

export function ShortcutsModal() {
    const { shortcutsOpen, setShortcutsOpen } = usePreferences();

    return (
        <Dialog.Root open={shortcutsOpen} onOpenChange={setShortcutsOpen}>
            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]" />
                <Dialog.Content
                    aria-label="Keyboard shortcuts"
                    className="fixed left-1/2 top-[10vh] z-50 max-h-[82dvh] w-[calc(100vw-1.5rem)] max-w-[520px] -translate-x-1/2 overflow-y-auto rounded-[var(--radius-lg)] border border-border-strong bg-surface shadow-[var(--shadow-panel)]"
                >
                    <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
                        <div>
                            <Dialog.Title className="font-editorial text-base font-semibold text-ink">
                                Keyboard Shortcuts
                            </Dialog.Title>
                            <Dialog.Description className="text-xs text-ink-muted">
                                Disabled automatically while typing inside form fields.
                            </Dialog.Description>
                        </div>
                        <Dialog.Close
                            aria-label="Close shortcuts dialog"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-ink-muted transition-colors hover:bg-surface-subtle hover:text-ink cursor-pointer"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </Dialog.Close>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-2">
                        <div className="space-y-2.5">
                            <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">
                                Navigation
                            </p>
                            <ul className="space-y-2">
                                {NAV_CHORDS.map((item) => (
                                    <li
                                        key={item.label}
                                        className="flex items-center justify-between gap-3 text-xs text-ink-secondary"
                                    >
                                        <span>{item.label}</span>
                                        <KbdChord keys={item.keys} size="xs" />
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="space-y-2.5">
                            <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-pine">
                                Utilities
                            </p>
                            <ul className="space-y-2">
                                {UTILITY_SHORTCUTS.map((item) => (
                                    <li
                                        key={item.label}
                                        className="flex items-center justify-between gap-3 text-xs text-ink-secondary"
                                    >
                                        <span>{item.label}</span>
                                        {item.keys.length > 1 ? (
                                            <KbdChord keys={item.keys} size="xs" />
                                        ) : (
                                            <Kbd size="xs">{item.keys[0]}</Kbd>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-border bg-surface-subtle/40 px-5 py-2.5 font-mono text-[0.68rem] text-ink-muted">
                        <span>Press keys sequentially for g-chords</span>
                        <span className="inline-flex items-center gap-1.5">
                            <Kbd size="xs">Esc</Kbd>
                            <span>close</span>
                        </span>
                    </div>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
