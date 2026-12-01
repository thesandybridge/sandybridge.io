import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProseEnhancer } from "@/components/ui/ProseEnhancer";
import { formatDisplayDate, getAllBlogPosts, getBlogPostBySlug } from "@/lib/content";
import { SITE, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
    return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);
    if (!post) {
        return { title: "Post not found" };
    }
    return {
        title: post.title,
        description: post.description || SITE.description,
        alternates: {
            canonical: `${SITE_URL}/blog/${post.slug}`,
        },
        openGraph: {
            type: "article",
            title: post.title,
            description: post.description || SITE.description,
            publishedTime: post.date,
            authors: [SITE.author],
            tags: post.tags,
        },
    };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const post = await getBlogPostBySlug(slug);
    if (!post) {
        notFound();
    }

    const allPosts = getAllBlogPosts();
    const index = allPosts.findIndex((p) => p.slug === post.slug);
    const newerPost = index > 0 ? allPosts[index - 1] : null;
    const olderPost = index >= 0 && index < allPosts.length - 1 ? allPosts[index + 1] : null;
    const showToc = post.rendered.headings.length >= 2;

    return (
        <article className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14">
            <div className="mb-8">
                <Link
                    href="/blog"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All writing</span>
                </Link>
            </div>

            <header className="max-w-3xl space-y-4 border-b border-border pb-8">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-muted">
                    <time dateTime={post.date} className="text-accent">
                        {formatDisplayDate(post.date)}
                    </time>
                    <span>·</span>
                    <span>{post.rendered.readingMinutes} min read</span>
                    <span>·</span>
                    <span>{post.rendered.wordCount.toLocaleString()} words</span>
                </div>

                <h1 className="font-editorial text-3xl font-semibold leading-[1.14] tracking-[-0.03em] text-ink sm:text-4xl">
                    {post.title}
                </h1>

                {post.description && (
                    <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
                        {post.description}
                    </p>
                )}

                {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                        {post.tags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}
                                className="rounded-[var(--radius-xs)] border border-border bg-surface-subtle px-2.5 py-0.5 font-mono text-[0.7rem] text-ink-muted transition-colors hover:border-accent-border hover:text-accent"
                            >
                                #{tag}
                            </Link>
                        ))}
                    </div>
                )}
            </header>

            <div className={`mt-10 grid gap-12 ${showToc ? "lg:grid-cols-12" : ""}`}>
                <div className={showToc ? "min-w-0 lg:col-span-8" : "min-w-0"}>
                    <ProseEnhancer>
                        <div
                            className="notebook-prose"
                            dangerouslySetInnerHTML={{ __html: post.rendered.html }}
                        />
                    </ProseEnhancer>
                </div>

                {showToc && (
                    <aside className="hidden lg:col-span-4 lg:block" aria-label="Table of contents">
                        <div className="sticky top-24 space-y-3 border-l border-border pl-5">
                            <p className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                On this page
                            </p>
                            <ul className="space-y-2 text-xs">
                                {post.rendered.headings.map((heading) => (
                                    <li key={heading.id} className={heading.level === 3 ? "pl-3" : ""}>
                                        <a
                                            href={`#${heading.id}`}
                                            className="text-ink-muted transition-colors hover:text-accent"
                                        >
                                            {heading.text}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                )}
            </div>

            <nav
                aria-label="Adjacent essays"
                className="mt-14 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
            >
                {newerPost ? (
                    <Link
                        href={`/blog/${newerPost.slug}`}
                        className="group rounded-[var(--radius-md)] border border-border bg-surface p-4 transition-colors hover:border-border-strong"
                    >
                        <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                            <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                            Newer
                        </span>
                        <p className="mt-1.5 font-medium text-ink transition-colors group-hover:text-accent">
                            {newerPost.title}
                        </p>
                    </Link>
                ) : (
                    <div />
                )}

                {olderPost && (
                    <Link
                        href={`/blog/${olderPost.slug}`}
                        className="group rounded-[var(--radius-md)] border border-border bg-surface p-4 text-right transition-colors hover:border-border-strong"
                    >
                        <span className="inline-flex items-center justify-end gap-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                            Older
                            <ArrowRight className="h-3 w-3" aria-hidden="true" />
                        </span>
                        <p className="mt-1.5 font-medium text-ink transition-colors group-hover:text-accent">
                            {olderPost.title}
                        </p>
                    </Link>
                )}
            </nav>
        </article>
    );
}
