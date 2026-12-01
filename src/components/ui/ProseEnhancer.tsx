"use client";

import { useEffect, useRef } from "react";

/**
 * Enhances server-rendered Shiki <pre> code blocks with unobtrusive copy buttons.
 */
export function ProseEnhancer({ children }: { children: React.ReactNode }) {
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const pres = Array.from(container.querySelectorAll("pre"));
        const buttons: HTMLButtonElement[] = [];

        for (const pre of pres) {
            if (pre.querySelector("[data-copy-code]")) continue;
            const btn = document.createElement("button");
            btn.type = "button";
            btn.dataset.copyCode = "true";
            btn.textContent = "Copy";
            btn.setAttribute("aria-label", "Copy code snippet");
            btn.className =
                "absolute right-2.5 top-2.5 rounded border border-border bg-surface-subtle/90 px-2 py-0.5 font-mono text-[0.68rem] text-ink-muted transition-colors hover:border-border-strong hover:text-ink cursor-pointer";
            btn.addEventListener("click", () => {
                const text = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
                void navigator.clipboard.writeText(text).then(() => {
                    btn.textContent = "Copied";
                    setTimeout(() => {
                        btn.textContent = "Copy";
                    }, 1500);
                });
            });
            pre.appendChild(btn);
            buttons.push(btn);
        }

        return () => {
            for (const btn of buttons) {
                btn.remove();
            }
        };
    }, []);

    return (
        <div ref={containerRef} className="min-w-0 w-full">
            {children}
        </div>
    );
}
