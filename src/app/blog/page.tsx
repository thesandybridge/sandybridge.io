import { Rss } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatDisplayDate, getAllBlogPosts, getAllBlogTags } from "@/lib/content";

export const metadata: Metadata = {
    title: "Writing",
    description:
        "Essays, systems notes, opinions on software engineering, Rust/WASM architecture, and occasional fiction.",
};

export default function BlogIndexPage() {
    const posts = getAllBlogPosts();
    const tags = getAllBlogTags();

    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="01 / Writing"
                title="Essays & Engineering Notes"
                description="Long-form thoughts on software architecture, Rust and WebAssembly, engineering craft, AI hype, Linux systems, and the occasional piece of fiction."
                metaLabel="Published"
                metaValue={`${posts.length} posts · RSS / Atom`}
            />

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-[var(--radius-sm)] border border-accent-border bg-accent-soft px-3 py-1 font-mono text-xs text-accent">
                        All ({posts.length})
                    </span>
                    {tags.map(({ tag, count }) => (
                        <Link
                            key={tag}
                            href={`/blog/tag/${encodeURIComponent(tag)}`}
                            className="rounded-[var(--radius-sm)] border border-border bg-surface px-3 py-1 font-mono text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
                        >
                            #{tag} ({count})
                        </Link>
                    ))}
                </div>

                <a
                    href="/feed.xml"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted hover:text-accent"
                >
                    <Rss className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>RSS Feed</span>
                </a>
            </div>

            <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
                {posts.map((post) => (
                    <article key={post.slug}>
                        <Link
                            href={`/blog/${post.slug}`}
                            className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-surface-subtle/60 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8 sm:px-6"
                        >
                            <div className="min-w-0 space-y-1.5">
                                <h2 className="font-editorial text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                                    {post.title}
                                </h2>
                                {post.description && (
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {post.description}
                                    </p>
                                )}
                                {post.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pt-0.5 font-mono text-[0.7rem] text-ink-muted">
                                        {post.tags.map((tag) => (
                                            <span key={tag}>#{tag}</span>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-ink-muted">
                                <span>{post.readingMinutes} min read</span>
                                <span>·</span>
                                <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
                            </div>
                        </Link>
                    </article>
                ))}
            </div>
        </div>
    );
}
