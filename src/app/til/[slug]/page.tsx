import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProseEnhancer } from "@/components/ui/ProseEnhancer";
import { formatDisplayDate, getAllTilEntries, getTilEntryBySlug } from "@/lib/content";
import { SITE, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
    return getAllTilEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const entry = await getTilEntryBySlug(slug);
    if (!entry) {
        return { title: "TIL not found" };
    }
    return {
        title: `${entry.title} — TIL`,
        description: entry.description || SITE.description,
        alternates: {
            canonical: `${SITE_URL}/til/${entry.slug}`,
        },
    };
}

export default async function TilDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const entry = await getTilEntryBySlug(slug);
    if (!entry) {
        notFound();
    }

    return (
        <article className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-8">
            <Link
                href="/til"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All TIL notes</span>
            </Link>

            <header className="glass-panel max-w-4xl space-y-3 rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ink-muted">
                    <span className="text-accent">TIL</span>
                    <span>·</span>
                    <time dateTime={entry.date}>{formatDisplayDate(entry.date)}</time>
                </div>
                <h1 className="font-editorial text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-ink sm:text-4xl">
                    {entry.title}
                </h1>
                {entry.description && <p className="text-base text-ink-secondary">{entry.description}</p>}
                <div className="flex flex-wrap gap-2 pt-1">
                    {entry.tags.map((tag) => (
                        <span
                            key={tag}
                            className="rounded border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[0.7rem] text-ink-muted"
                        >
                            #{tag}
                        </span>
                    ))}
                </div>
            </header>

            <ProseEnhancer>
                <div className="notebook-prose" dangerouslySetInnerHTML={{ __html: entry.rendered.html }} />
            </ProseEnhancer>
        </article>
    );
}
