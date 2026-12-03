import type { ReactNode } from "react";
import { SITE } from "@/lib/site";

interface PageHeaderProps {
    sector: string;
    title: string;
    description: ReactNode;
    metaLabel?: string;
    metaValue?: string;
}

export function PageHeader({ sector, title, description, metaLabel, metaValue }: PageHeaderProps) {
    return (
        <header className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl space-y-3">
                    <div className="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-accent">
                        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent/85" />
                        <span>{sector}</span>
                    </div>
                    <h1 className="font-editorial text-3xl font-semibold leading-[1.04] tracking-[-0.032em] text-ink sm:text-5xl">
                        {title}
                    </h1>
                    <p className="text-base leading-relaxed text-ink-secondary sm:text-[1.05rem]">
                        {description}
                    </p>
                </div>

                <div className="shrink-0 border-t border-border/80 pt-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 lg:text-right">
                    <div className="text-ink-secondary">{metaLabel ?? SITE.name}</div>
                    <div className="mt-1 text-ink-muted">{metaValue ?? SITE.location}</div>
                    <div className="mt-1 text-[0.62rem] text-ink-muted/80">
                        @{SITE.handle} · Zero Trackers
                    </div>
                </div>
            </div>
        </header>
    );
}
