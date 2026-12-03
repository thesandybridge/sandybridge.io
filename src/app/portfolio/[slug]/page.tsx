import { ArrowLeft, ArrowUpRight, BookOpen, Package } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DemoEmbed } from "@/components/demos/DemoEmbed";
import { ProseEnhancer } from "@/components/ui/ProseEnhancer";
import { formatDisplayDate, getAllPortfolioItems, getPortfolioItemBySlug } from "@/lib/content";
import { SITE, SITE_URL } from "@/lib/site";

export function generateStaticParams() {
    return getAllPortfolioItems().map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const item = await getPortfolioItemBySlug(slug);
    if (!item) {
        return { title: "Project not found" };
    }
    const ogImage = `${SITE_URL}/og/portfolio-${item.slug.replace(/[^a-z0-9_-]/gi, "-")}.png`;
    return {
        title: item.title,
        description: item.description || SITE.description,
        alternates: {
            canonical: `${SITE_URL}/portfolio/${item.slug}`,
        },
        openGraph: {
            type: "article",
            title: item.title,
            description: item.description || SITE.description,
            images: [{ url: ogImage, width: 1200, height: 630, alt: item.title }],
        },
        twitter: {
            card: "summary_large_image",
            title: item.title,
            description: item.description || SITE.description,
            images: [ogImage],
        },
    };
}

export default async function PortfolioDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const item = await getPortfolioItemBySlug(slug);
    if (!item) {
        notFound();
    }

    return (
        <article className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <div>
                <Link
                    href="/portfolio"
                    className="inline-flex items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent"
                >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All work</span>
                </Link>
            </div>

            <header className="glass-panel grid gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-12">
                <div className="min-w-0 space-y-4 lg:col-span-8">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.11em]">
                        <span className="text-accent">{item.category}</span>
                        <span className="text-ink-muted">·</span>
                        <time dateTime={item.date} className="text-ink-muted">
                            {formatDisplayDate(item.date)}
                        </time>
                        {item.work && (
                            <span className="rounded border border-border bg-surface-subtle px-2 py-0.5 text-[0.68rem] text-ink-muted">
                                Professional Work
                            </span>
                        )}
                        {item.archived && (
                            <span className="rounded border border-border bg-surface-subtle px-2 py-0.5 text-[0.68rem] text-ink-muted">
                                Archived Deployment
                            </span>
                        )}
                    </div>

                    <h1 className="font-editorial text-3xl font-semibold leading-[1.06] tracking-[-0.032em] text-ink sm:text-5xl">
                        {item.title}
                    </h1>

                    {item.description && (
                        <p className="text-base leading-relaxed text-ink-secondary sm:text-lg">
                            {item.description}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                        {item.tags.map((tag) => (
                            <span
                                key={tag}
                                className="rounded-[var(--radius-xs)] border border-border bg-surface-subtle px-2.5 py-0.5 font-mono text-[0.7rem] text-ink-muted"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>

                <aside className="min-w-0 lg:col-span-4">
                    <div className="glass-panel rounded-[var(--radius-md)] p-4 space-y-2.5 font-mono text-xs">
                        <div className="border-b border-border pb-2 text-[0.68rem] uppercase tracking-[0.12em] text-ink-muted">
                            Links &amp; Artifacts
                        </div>
                        <div className="flex flex-col gap-2">
                            {item.github && (
                                <a
                                    href={item.github}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-between text-ink transition-colors hover:text-accent"
                                >
                                    <span>GitHub Repository</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                            {item.url && !item.archived && (
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-between text-accent hover:underline underline-offset-4"
                                >
                                    <span>Live Site</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                            {item.npm && (
                                <a
                                    href={item.npm}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-between text-ink-secondary hover:text-ink"
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <Package className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                                        npm Package
                                    </span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            )}
                            {item.blog && (
                                <Link
                                    href={item.blog}
                                    className="inline-flex items-center justify-between text-pine hover:underline underline-offset-4"
                                >
                                    <span className="inline-flex items-center gap-1.5">
                                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                                        Read the build story
                                    </span>
                                    <span>→</span>
                                </Link>
                            )}
                            {item.archived && (
                                <p className="pt-1 text-[0.7rem] leading-relaxed text-ink-muted">
                                    The original hosted demo has been retired; source code and notes remain
                                    archived here.
                                </p>
                            )}
                        </div>
                    </div>
                </aside>
            </header>

            {item.image && (
                <figure className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
                    <img src={`/assets/portfolio/${item.image}`} alt={item.title} className="w-full h-auto" />
                </figure>
            )}

            {item.rendered.demoId && <DemoEmbed demoId={item.rendered.demoId} />}

            <ProseEnhancer>
                <div className="notebook-prose" dangerouslySetInnerHTML={{ __html: item.rendered.html }} />
            </ProseEnhancer>
        </article>
    );
}
