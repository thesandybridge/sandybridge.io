import { Rss } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogListReactionPills, BlogListReactionsProvider } from "@/components/blog/BlogListReactions";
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

            <BlogListReactionsProvider slugs={posts.map((post) => post.slug)}>
                <div className="notebook-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                    {posts.map((post, idx) => (
                        <article
                            key={post.slug}
                            className="notebook-cell grid gap-2 p-5 transition-colors hover:bg-surface-subtle/45 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-6 sm:py-6"
                        >
                            <div className="space-y-0.5 font-mono text-xs sm:col-span-3">
                                <div className="text-[0.68rem] uppercase tracking-[0.14em] text-accent">
                                    No. {String(idx + 1).padStart(2, "0")}
                                </div>
                                <time dateTime={post.date} className="block text-ink-muted">
                                    {formatDisplayDate(post.date)}
                                </time>
                                {post.updated ? (
                                    <span className="block text-[0.68rem] text-pine">Edited</span>
                                ) : null}
                            </div>

                            <div className="min-w-0 space-y-1.5 sm:col-span-7">
                                <h2 className="font-editorial text-xl font-semibold text-ink sm:text-[1.35rem]">
                                    <Link
                                        href={`/blog/${post.slug}`}
                                        className="transition-colors hover:text-accent"
                                    >
                                        {post.title}
                                    </Link>
                                </h2>
                                {post.description ? (
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {post.description}
                                    </p>
                                ) : null}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                    {post.tags.length > 0 ? (
                                        <div className="flex flex-wrap gap-2 font-mono text-[0.7rem] text-ink-muted">
                                            {post.tags.map((tag) => (
                                                <span key={tag}>#{tag}</span>
                                            ))}
                                        </div>
                                    ) : (
                                        <div />
                                    )}
                                    <BlogListReactionPills slug={post.slug} title={post.title} />
                                </div>
                            </div>

                            <div className="font-mono text-xs uppercase text-ink-muted sm:col-span-2 sm:text-right">
                                {post.readingMinutes} min
                            </div>
                        </article>
                    ))}
                </div>
            </BlogListReactionsProvider>
        </div>
    );
}
