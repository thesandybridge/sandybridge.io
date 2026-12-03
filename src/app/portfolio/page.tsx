import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { PortfolioExplorer } from "@/components/portfolio/PortfolioExplorer";
import { getAllPortfolioItems } from "@/lib/content";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
    title: "Work Archive",
    description:
        "Personal software projects, Rust CLI tools, systems experiments, browser WASM demos, and career work by Matt Miller (@thesandybridge).",
};

export default function PortfolioIndexPage() {
    const items = getAllPortfolioItems().map((item) => ({
        slug: item.slug,
        title: item.title,
        date: item.date,
        description: item.description,
        tags: item.tags,
        category: item.category,
        featured: item.featured,
        work: item.work,
        archived: item.archived,
        draft: item.draft,
        image: item.image,
        github: item.github,
        npm: item.npm,
        url: item.url,
        blog: item.blog,
        hasDemo: item.hasDemo,
    }));

    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="02 / Work Archive"
                title="Personal Systems, Tools & Archive"
                description={
                    <>
                        Open-source tools, Rust/WASM prototypes, libraries, and career highlights built under{" "}
                        <span className="font-mono text-ink">@{SITE.handle}</span>. Active commercial studio
                        products live over at{" "}
                        <a
                            href={SITE.studio.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-pine underline decoration-pine-border underline-offset-4 hover:decoration-pine"
                        >
                            M.F. Miller Supply Co.
                        </a>
                    </>
                }
                metaLabel="Archive"
                metaValue={`${items.length} projects · 3 live demos`}
            />

            {/* Studio products callout bar */}
            <div className="glass-panel flex flex-col gap-4 rounded-[var(--radius-lg)] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-pine">
                        Current Studio Products · M.F. Miller Supply Co.
                    </p>
                    <p className="text-sm text-ink-secondary">
                        Looking for <strong className="text-ink">Homeberry</strong>,{" "}
                        <strong className="text-ink">Dispersion</strong>, or{" "}
                        <strong className="text-ink">Sentinel</strong>? They maintain their own shelf and
                        interactive Rust/WASM lab on the studio site.
                    </p>
                </div>
                <a
                    href={`${SITE.studio.url}/products`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border border-pine-border bg-pine-soft px-3.5 py-2 font-mono text-xs text-pine transition-colors hover:border-pine hover:bg-[color-mix(in_srgb,var(--pine)_16%,transparent)]"
                >
                    <span>View studio products</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
            </div>

            <PortfolioExplorer items={items} />
        </div>
    );
}
