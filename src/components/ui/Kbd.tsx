import { Kbd as UiKbd } from "@mfmiller-supply-co/ui/primitives";
import type { ReactNode } from "react";

type KbdSize = "xs" | "sm" | "md";

/**
 * Tactile single-key `<kbd>` keycap delegating sculpted 16x16 modifier glyphs
 * and mobile visibility to `@mfmiller-supply-co/ui/primitives`.
 */
export function Kbd({
    children,
    size = "sm",
    active = false,
    hideOnMobile = false,
    className = "",
}: {
    children: ReactNode;
    size?: KbdSize;
    active?: boolean;
    hideOnMobile?: boolean;
    className?: string;
}) {
    const uiSize = size === "md" ? "md" : "sm";
    const activeClasses = active
        ? "[&_kbd]:border-accent-border [&_kbd]:bg-accent-fill [&_kbd]:bg-none [&_kbd]:text-accent-ink [&_kbd]:shadow-none"
        : "";
    const xsClasses = size === "xs" ? "[&_kbd]:h-[18px] [&_kbd]:min-w-[18px] [&_kbd]:text-[10px]" : "";

    if (typeof children === "string") {
        return (
            <UiKbd
                size={uiSize}
                hideOnMobile={hideOnMobile}
                className={`${xsClasses} ${activeClasses} ${className}`.trim()}
            >
                {children}
            </UiKbd>
        );
    }

    if (children === null || children === undefined) {
        return null;
    }

    return (
        <kbd
            className={`${hideOnMobile ? "hidden md:inline-flex" : "inline-flex"} shrink-0 select-none items-center justify-center whitespace-nowrap rounded-[5px] border font-mono font-medium leading-none tracking-normal ${
                active
                    ? "border-accent-border bg-accent-fill text-accent-ink"
                    : "border-border-strong/90 bg-gradient-to-b from-surface-subtle to-surface text-ink-secondary shadow-[0_1.5px_0_var(--border-strong),inset_0_1px_0_var(--glass-highlight)]"
            } ${size === "xs" ? "h-[18px] min-w-[18px] px-1 text-[10px]" : size === "sm" ? "h-[20px] min-w-[20px] px-1 text-[0.65rem]" : "h-[22px] min-w-[22px] px-1.5 text-[0.68rem]"} ${className}`}
        >
            {children}
        </kbd>
    );
}

/**
 * Multi-key keyboard chord rendering discrete sculpted `<kbd>` keycaps per key (e.g. `⌘` `K`).
 */
export function KbdChord({
    keys,
    size = "sm",
    active = false,
    hideOnMobile = false,
    className = "",
}: {
    keys: string[];
    size?: KbdSize;
    active?: boolean;
    hideOnMobile?: boolean;
    className?: string;
}) {
    const joined = keys.join(" ");
    return (
        <Kbd size={size} active={active} hideOnMobile={hideOnMobile} className={className}>
            {joined}
        </Kbd>
    );
}
