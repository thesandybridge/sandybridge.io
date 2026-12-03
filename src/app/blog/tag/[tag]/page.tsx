import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatDisplayDate, getAllBlogPosts, getAllBlogTags } from "@/lib/content";

export function generateStaticParams() {
    return getAllBlogTags().map(({ tag }) => ({ tag }));
}

export async function generateMetadata({ params }: { params: Promise<{ tag: string }> }): Promise<Metadata> {
    const { tag } = await params;
    const decoded = decodeURIComponent(tag);
    return {
        title: `#${decoded} — Writing`,
        description: `Essays and technical notes tagged #${decoded} on sandybridge.io.`,
    };
}

export default async function BlogTagPage({ params }: { params: Promise<{ tag: string }> }) {
    const { tag } = await params;
    const decoded = decodeURIComponent(tag).toLowerCase();
    const matching = getAllBlogPosts().filter((post) => post.tags.some((t) => t.toLowerCase() === decoded));

    if (matching.length === 0) {
        notFound();
    }

    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-8">
            <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-accent"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All writing</span>
            </Link>

            <PageHeader
                sector="01 / Writing · Tag"
                title={`#${decoded}`}
                description={`Showing ${matching.length} ${matching.length === 1 ? "essay" : "essays"} filed under #${decoded}.`}
            />

            <div className="notebook-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                {matching.map((post) => (
                    <Link
                        key={post.slug}
                        href={`/blog/${post.slug}`}
                        className="notebook-cell group flex flex-col gap-2 p-5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-6 sm:py-6"
                    >
                        <div className="min-w-0 space-y-1.5">
                            <h2 className="font-editorial text-xl font-semibold text-ink transition-colors group-hover:text-accent">
                                {post.title}
                            </h2>
                            {post.description && (
                                <p className="text-sm text-ink-secondary">{post.description}</p>
                            )}
                        </div>
                        <time dateTime={post.date} className="shrink-0 font-mono text-xs text-ink-muted">
                            {formatDisplayDate(post.date)}
                        </time>
                    </Link>
                ))}
            </div>
        </div>
    );
}
