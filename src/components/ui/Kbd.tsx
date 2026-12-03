import type { ReactNode } from "react";

type KbdSize = "xs" | "sm" | "md";

const SIZE_CLASSES: Record<KbdSize, string> = {
    xs: "min-w-[18px] h-[18px] px-1 text-[10px]",
    sm: "min-w-[20px] h-[20px] px-1.5 text-[11px]",
    md: "min-w-[24px] h-[24px] px-1.5 text-[12px]",
};

/**
 * Tactile single-key `<kbd>` keycap matching the Sentinel / M.F. Miller Supply Co. ecosystem.
 */
export function Kbd({
    children,
    size = "sm",
    active = false,
    className = "",
}: {
    children: ReactNode;
    size?: KbdSize;
    active?: boolean;
    className?: string;
}) {
    return (
        <kbd
            className={`inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-[5px] border font-mono font-medium leading-none tracking-normal ${
                active
                    ? "border-accent-border bg-accent-fill text-accent-ink"
                    : "border-border-strong/80 bg-surface text-ink-secondary shadow-[inset_0_-1px_0_var(--border-strong)]"
            } ${SIZE_CLASSES[size]} ${className}`}
        >
            {children}
        </kbd>
    );
}

/**
 * Multi-key keyboard chord rendering individual `<kbd>` elements per key (e.g. `⌘` `K`).
 */
export function KbdChord({
    keys,
    size = "sm",
    active = false,
    className = "",
}: {
    keys: string[];
    size?: KbdSize;
    active?: boolean;
    className?: string;
}) {
    return (
        <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${className}`}>
            {keys.map((key, idx) => (
                <Kbd key={`${key}-${idx}`} size={size} active={active}>
                    {key}
                </Kbd>
            ))}
        </span>
    );
}
