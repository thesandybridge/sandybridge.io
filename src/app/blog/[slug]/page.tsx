import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleActionsBar } from "@/components/blog/ArticleActionsBar";
import { ArticleReactions } from "@/components/blog/ArticleReactions";
import { ReadingProgress } from "@/components/blog/ReadingProgress";
import { TableOfContents } from "@/components/blog/TableOfContents";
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
    const ogImage = `${SITE_URL}/og/blog-${post.slug.replace(/[^a-z0-9_-]/gi, "-")}.png`;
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
            modifiedTime: post.updated,
            authors: [SITE.author],
            tags: post.tags,
            images: [{ url: ogImage, width: 1200, height: 630, alt: post.title }],
        },
        twitter: {
            card: "summary_large_image",
            title: post.title,
            description: post.description || SITE.description,
            images: [ogImage],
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
    const markdownHref = `/md/blog/${encodeURIComponent(post.slug)}.md`;

    return (
        <>
            <ReadingProgress
                key={`hud-${post.slug}`}
                slug={post.slug}
                title={post.title}
                summary={post.description}
                readingTimeMinutes={post.rendered.readingMinutes}
                headings={post.rendered.headings}
            />
            <article className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14">
                <div className="mb-6">
                    <Link
                        href="/blog"
                        className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                    >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>All writing</span>
                    </Link>
                </div>

                <header className="glass-panel mt-2 rounded-2xl p-6 sm:mt-4 sm:p-8">
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12">
                        <div className="min-w-0 space-y-4 lg:col-span-8">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-ink-muted">
                                <time dateTime={post.date} className="text-accent">
                                    {formatDisplayDate(post.date)}
                                </time>
                                {post.updated ? (
                                    <>
                                        <span>·</span>
                                        <span className="text-pine" data-testid="article-updated-badge">
                                            Edited{" "}
                                            <time dateTime={post.updated}>
                                                {formatDisplayDate(post.updated)}
                                            </time>
                                            {post.revisionNote ? ` · ${post.revisionNote}` : ""}
                                        </span>
                                    </>
                                ) : null}
                                <span>·</span>
                                <span>{post.rendered.readingMinutes} min read</span>
                            </div>

                            <h1 className="font-editorial text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-ink sm:text-[2.75rem]">
                                {post.title}
                            </h1>

                            {post.description ? (
                                <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
                                    {post.description}
                                </p>
                            ) : null}

                            <div className="pt-1">
                                <ArticleActionsBar
                                    slug={post.slug}
                                    title={post.title}
                                    summary={post.description}
                                />
                            </div>
                        </div>

                        <div className="flex min-w-0 flex-col gap-3 border-t border-border/80 pt-4 lg:col-span-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                            <div className="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-accent">
                                Essay Dossier
                            </div>
                            <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 font-mono text-xs">
                                <div>
                                    <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                        Published
                                    </dt>
                                    <dd className="mt-0.5 tabular-nums text-ink">
                                        <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                        Reading time
                                    </dt>
                                    <dd className="mt-0.5 tabular-nums text-ink">
                                        {post.rendered.readingMinutes} min
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                        Word count
                                    </dt>
                                    <dd className="mt-0.5 tabular-nums text-ink">
                                        {post.rendered.wordCount.toLocaleString("en-US")}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-[0.65rem] uppercase tracking-wider text-ink-muted">
                                        Markdown twin
                                    </dt>
                                    <dd className="mt-0.5">
                                        <a
                                            href={markdownHref}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-accent hover:underline underline-offset-4"
                                        >
                                            <FileText className="h-3 w-3" aria-hidden="true" />
                                            <span>.md</span>
                                        </a>
                                    </dd>
                                </div>
                            </dl>

                            {post.tags.length > 0 ? (
                                <div className="flex flex-wrap gap-1.5 border-t border-border/70 pt-2.5">
                                    {post.tags.map((tag) => (
                                        <Link
                                            key={tag}
                                            href={`/blog/tag/${encodeURIComponent(tag.toLowerCase())}`}
                                            className="rounded-[var(--radius-xs)] border border-border bg-surface-subtle px-2 py-0.5 font-mono text-[0.68rem] text-ink-muted transition-colors hover:border-accent-border hover:text-accent"
                                        >
                                            #{tag}
                                        </Link>
                                    ))}
                                </div>
                            ) : null}
                        </div>
                    </div>
                </header>

                <div className={`mt-10 grid gap-12 ${showToc ? "lg:grid-cols-12" : ""}`}>
                    <div className={showToc ? "min-w-0 lg:col-span-8" : "min-w-0"}>
                        <ProseEnhancer>
                            <div
                                className="notebook-prose"
                                dangerouslySetInnerHTML={{ __html: post.rendered.html }}
                            />
                        </ProseEnhancer>

                        <ArticleReactions slug={post.slug} />
                    </div>

                    {showToc ? (
                        <TableOfContents
                            headings={post.rendered.headings}
                            wordCount={post.rendered.wordCount}
                            readingTimeMinutes={post.rendered.readingMinutes}
                        />
                    ) : null}
                </div>

                <nav
                    aria-label="Adjacent essays"
                    className="mt-14 grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
                >
                    {newerPost ? (
                        <Link
                            href={`/blog/${newerPost.slug}`}
                            className="group min-w-0 rounded-[var(--radius-md)] border border-border bg-surface p-4 transition-colors hover:border-border-strong"
                        >
                            <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                                Newer
                            </span>
                            <p className="mt-1.5 break-words font-medium text-ink transition-colors group-hover:text-accent">
                                {newerPost.title}
                            </p>
                        </Link>
                    ) : (
                        <div />
                    )}

                    {olderPost ? (
                        <Link
                            href={`/blog/${olderPost.slug}`}
                            className="group min-w-0 rounded-[var(--radius-md)] border border-border bg-surface p-4 text-right transition-colors hover:border-border-strong"
                        >
                            <span className="inline-flex items-center justify-end gap-1 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                                Older
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </span>
                            <p className="mt-1.5 break-words font-medium text-ink transition-colors group-hover:text-accent">
                                {olderPost.title}
                            </p>
                        </Link>
                    ) : null}
                </nav>
            </article>
        </>
    );
}
