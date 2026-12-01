"use client";

import { ChevronDown, Cpu, Fingerprint } from "lucide-react";
import { useState } from "react";

export function SandyBridgeOrigin() {
    const [open, setOpen] = useState(false);

    return (
        <div className="pt-1">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-surface-subtle/70 px-3 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-accent-border hover:text-ink cursor-pointer"
            >
                <Cpu className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span>Why &ldquo;Sandy Bridge&rdquo;?</span>
                <ChevronDown
                    className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                />
            </button>

            {open && (
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
                        <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>The Silicon (2011)</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            Intel&rsquo;s 2011 Sandy Bridge microarchitecture introduced the on-die ring bus
                            and integrated graphics &mdash; one of the most durable, fondly remembered CPU
                            generations ever shipped.
                        </p>
                    </div>
                    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
                        <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-pine">
                            <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>The Alter-Ego</span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                            I picked up the handle the year it launched. Fifteen years later, it&rsquo;s still
                            my handle across GitHub, games, homelab infrastructure, email, and personal essays
                            &mdash; the personal counterpart to{" "}
                            <a
                                href="https://mfmillersupplyco.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-pine underline decoration-pine-border underline-offset-4 hover:decoration-pine"
                            >
                                M.F. Miller Supply Co.
                            </a>
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}
