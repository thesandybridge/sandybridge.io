import type { ReactNode } from "react";

interface PageHeaderProps {
    sector: string;
    title: string;
    description: ReactNode;
    metaLabel?: string;
    metaValue?: string;
}

export function PageHeader({ sector, title, description, metaLabel, metaValue }: PageHeaderProps) {
    return (
        <header className="border-b border-border pb-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <div className="max-w-2xl space-y-3">
                    <p className="section-kicker">{sector}</p>
                    <h1 className="font-editorial text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                        {title}
                    </h1>
                    <p className="text-base leading-relaxed text-ink-secondary">{description}</p>
                </div>
                {metaLabel && metaValue && (
                    <div className="shrink-0 border-l border-border pl-4 font-mono text-xs">
                        <div className="uppercase tracking-[0.12em] text-ink-muted">{metaLabel}</div>
                        <div className="mt-1 text-ink">{metaValue}</div>
                    </div>
                )}
            </div>
        </header>
    );
}
