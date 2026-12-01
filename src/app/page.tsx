import { ArrowRight, ArrowUpRight, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";
import { RingBusSchematic } from "@/components/home/RingBusSchematic";
import { SandyBridgeOrigin } from "@/components/home/SandyBridgeOrigin";
import { formatDisplayDate, getAllBlogPosts, getAllPortfolioItems, getAllTilEntries } from "@/lib/content";
import { SITE } from "@/lib/site";

export default function HomePage() {
    const allPosts = getAllBlogPosts();
    const recentPosts = allPosts.slice(0, 5);
    const allPortfolio = getAllPortfolioItems();
    const selectedWork = allPortfolio.filter((item) => item.featured || item.hasDemo).slice(0, 4);
    const allTils = getAllTilEntries();
    const recentTils = allTils.slice(0, 3);

    return (
        <div className="relative overflow-x-clip">
            {/* Subtle architectural grid backdrop behind hero */}
            <div
                aria-hidden="true"
                className="hero-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[480px]"
            />

            <div className="relative mx-auto max-w-[var(--site-max-width)] px-4 py-8 sm:px-6 sm:py-16 space-y-16 sm:space-y-20">
                {/* Architectural Hero + Sandy Bridge Ring-Bus Schematic */}
                <section className="space-y-8 sm:space-y-10">
                    <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12">
                        <div className="min-w-0 space-y-6 lg:col-span-7">
                            <div
                                style={{ ["--stagger-delay" as string]: "0ms" }}
                                className="glass-panel sb-stagger inline-flex max-w-full items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.13em] text-ink-secondary"
                            >
                                <span
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                                    aria-hidden="true"
                                />
                                <span className="text-accent">@{SITE.handle}</span>
                                <span className="text-ink-muted">·</span>
                                <span className="sm:hidden">Lehigh Valley, PA</span>
                                <span className="hidden sm:inline">{SITE.location}</span>
                            </div>

                            <div className="space-y-4">
                                <h1
                                    style={{ ["--stagger-delay" as string]: "45ms" }}
                                    className="font-editorial hero-display-gradient sb-stagger text-[clamp(2.65rem,7vw,4.35rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
                                >
                                    Matt Miller
                                </h1>
                                <p
                                    style={{ ["--stagger-delay" as string]: "90ms" }}
                                    className="sb-stagger max-w-2xl text-[1.05rem] leading-relaxed text-ink-secondary sm:text-[1.14rem]"
                                >
                                    Software engineer, systems builder, and founder of{" "}
                                    <a
                                        href={SITE.studio.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-medium text-pine underline decoration-pine-border underline-offset-4 transition-colors hover:decoration-pine"
                                    >
                                        {SITE.studio.name}
                                    </a>{" "}
                                    I build local-first native Apple apps, Rust infrastructure, and web
                                    software. <span className="text-ink">sandybridge.io</span> is my personal
                                    alter-ego, engineering notebook, and open project archive.
                                </p>
                            </div>

                            <div
                                style={{ ["--stagger-delay" as string]: "135ms" }}
                                className="sb-stagger flex flex-wrap items-center gap-3 pt-1"
                            >
                                <Link
                                    href="/blog"
                                    className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-accent-border bg-accent-fill px-4 py-2 font-mono text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink"
                                >
                                    <span>Read writing</span>
                                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </Link>
                                <Link
                                    href="/portfolio"
                                    className="inline-flex items-center gap-2 rounded-[var(--radius-sm)] border border-border bg-surface px-4 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-border-strong hover:text-ink"
                                >
                                    <span>Browse archive ({allPortfolio.length})</span>
                                </Link>
                                <a
                                    href={SITE.studio.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-pine-border bg-pine-soft px-4 py-2 font-mono text-xs text-pine transition-colors hover:border-pine hover:text-ink"
                                >
                                    <span>M.F. Miller Supply Co.</span>
                                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                                </a>
                            </div>

                            <div style={{ ["--stagger-delay" as string]: "175ms" }} className="sb-stagger">
                                <SandyBridgeOrigin />
                            </div>
                        </div>

                        <div
                            style={{ ["--stagger-delay" as string]: "140ms" }}
                            className="sb-stagger min-w-0 lg:col-span-5 lg:pt-2"
                        >
                            <RingBusSchematic
                                postCount={allPosts.length}
                                projectCount={allPortfolio.length}
                                tilCount={allTils.length}
                            />
                        </div>
                    </div>

                    {/* 4-cell architectural identity spec strip */}
                    <dl
                        style={{ ["--stagger-delay" as string]: "210ms" }}
                        className="glass-panel sb-stagger grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-lg)] bg-border lg:grid-cols-4"
                    >
                        <div className="min-w-0 bg-surface/95 px-3 py-3 sm:px-4 sm:py-3.5">
                            <dt className="font-mono text-[0.63rem] uppercase tracking-[0.11em] text-ink-muted sm:text-[0.65rem]">
                                Alter-Ego
                            </dt>
                            <dd className="mt-1 break-words font-mono text-[0.72rem] text-accent sm:text-xs">
                                @{SITE.handle} · Est. 2011
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/95 px-3 py-3 sm:px-4 sm:py-3.5">
                            <dt className="font-mono text-[0.63rem] uppercase tracking-[0.11em] text-ink-muted sm:text-[0.65rem]">
                                Studio
                            </dt>
                            <dd className="mt-1 break-words font-mono text-[0.72rem] text-pine sm:text-xs">
                                M.F. Miller Supply Co.
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/95 px-3 py-3 sm:px-4 sm:py-3.5">
                            <dt className="font-mono text-[0.63rem] uppercase tracking-[0.11em] text-ink-muted sm:text-[0.65rem]">
                                Core Stack
                            </dt>
                            <dd className="mt-1 break-words font-mono text-[0.72rem] text-ink sm:text-xs">
                                Swift 6 · Rust · WASM · TS
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/95 px-3 py-3 sm:px-4 sm:py-3.5">
                            <dt className="font-mono text-[0.63rem] uppercase tracking-[0.11em] text-ink-muted sm:text-[0.65rem]">
                                Posture
                            </dt>
                            <dd className="mt-1 break-words font-mono text-[0.72rem] text-ink sm:text-xs">
                                Zero Trackers · Agent Ready
                            </dd>
                        </div>
                    </dl>
                </section>

                {/* 01 / Ecosystem — M.F. Miller Supply Co. */}
                <section aria-labelledby="ecosystem-heading" className="space-y-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-1.5">
                            <p className="font-mono text-[0.72rem] uppercase tracking-[0.11em] text-pine">
                                01 / Ecosystem · M.F. Miller Supply Co.
                            </p>
                            <h2
                                id="ecosystem-heading"
                                className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink"
                            >
                                Where my commercial &amp; studio software lives
                            </h2>
                        </div>
                        <a
                            href={SITE.studio.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-mono text-xs text-pine hover:underline underline-offset-4"
                        >
                            <span>Visit mfmillersupplyco.com</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-[var(--radius-lg)] sm:grid-cols-2 lg:grid-cols-4">
                        {SITE.ecosystem.map((prop) => (
                            <a
                                key={prop.name}
                                href={prop.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="notebook-cell group flex flex-col justify-between p-5 transition-colors hover:bg-surface-subtle/60"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.11em]">
                                        <span className="inline-flex items-center gap-2 text-ink-muted">
                                            <span
                                                className="h-2 w-2 rounded-full"
                                                style={{ backgroundColor: prop.accentVar }}
                                                aria-hidden="true"
                                            />
                                            {prop.badge}
                                        </span>
                                        <ArrowUpRight
                                            className="h-3.5 w-3.5 text-ink-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-editorial text-base font-semibold text-ink transition-colors group-hover:text-accent">
                                            {prop.name}
                                        </h3>
                                        <p className="mt-0.5 font-mono text-[0.7rem] text-ink-muted">
                                            {prop.role}
                                        </p>
                                    </div>
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {prop.summary}
                                    </p>
                                </div>
                                <p className="mt-4 truncate pt-3 border-t border-border/70 font-mono text-[0.7rem] text-ink-muted group-hover:text-ink">
                                    {prop.displayUrl}
                                </p>
                            </a>
                        ))}
                    </div>
                </section>

                {/* 02 / Recent Writing */}
                <section aria-labelledby="writing-heading" className="space-y-5">
                    <div className="flex items-end justify-between gap-4">
                        <div className="space-y-1.5">
                            <p className="section-kicker">02 / Writing</p>
                            <h2
                                id="writing-heading"
                                className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink"
                            >
                                Essays, opinions &amp; build notes
                            </h2>
                        </div>
                        <Link
                            href="/blog"
                            className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                        >
                            <span>All {allPosts.length} posts</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface">
                        {recentPosts.map((post) => (
                            <Link
                                key={post.slug}
                                href={`/blog/${post.slug}`}
                                className="group flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-surface-subtle/60 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8"
                            >
                                <div className="min-w-0 space-y-1">
                                    <h3 className="font-editorial text-base font-medium text-ink transition-colors group-hover:text-accent sm:text-[1.05rem]">
                                        {post.title}
                                    </h3>
                                    {post.description && (
                                        <p className="text-sm text-ink-secondary line-clamp-2">
                                            {post.description}
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-ink-muted">
                                    <span>{post.readingMinutes} min</span>
                                    <span>·</span>
                                    <time dateTime={post.date}>{formatDisplayDate(post.date)}</time>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 03 / Selected Personal Work & Live WASM Demos */}
                <section aria-labelledby="work-heading" className="space-y-5">
                    <div className="flex items-end justify-between gap-4">
                        <div className="space-y-1.5">
                            <p className="section-kicker">03 / Personal Archive</p>
                            <h2
                                id="work-heading"
                                className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink"
                            >
                                Selected builds &amp; browser demos
                            </h2>
                        </div>
                        <Link
                            href="/portfolio"
                            className="inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                        >
                            <span>View all {allPortfolio.length}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-[var(--radius-lg)] md:grid-cols-2">
                        {selectedWork.map((item) => (
                            <Link
                                key={item.slug}
                                href={`/portfolio/${item.slug}`}
                                className="notebook-cell group flex flex-col justify-between p-5 transition-colors hover:bg-surface-subtle/60 sm:p-6"
                            >
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between gap-2 font-mono text-[0.68rem] uppercase tracking-[0.11em]">
                                        <span className="text-ink-muted">
                                            {item.category} · {item.date.slice(0, 4)}
                                        </span>
                                        {item.hasDemo && (
                                            <span className="inline-flex items-center gap-1 rounded border border-accent-border bg-accent-soft px-1.5 py-0.5 text-accent">
                                                <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                                                Interactive Demo
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-editorial text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                                    <div className="flex flex-wrap gap-1.5">
                                        {item.tags.slice(0, 3).map((tag) => (
                                            <span
                                                key={tag}
                                                className="font-mono text-[0.68rem] text-ink-muted"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                    <span className="font-mono text-xs text-accent">Inspect →</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </section>

                {/* 04 / Workbench Snapshot */}
                <section aria-labelledby="workbench-heading" className="space-y-5">
                    <div className="space-y-1.5">
                        <p className="section-kicker">04 / Workbench</p>
                        <h2
                            id="workbench-heading"
                            className="font-editorial text-2xl font-semibold tracking-[-0.025em] text-ink"
                        >
                            Now, TIL &amp; daily tools
                        </h2>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-[var(--radius-lg)] lg:grid-cols-3">
                        <div className="notebook-cell flex flex-col justify-between p-5 sm:p-6">
                            <div className="space-y-2.5">
                                <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                                    /now
                                </p>
                                <h3 className="font-editorial text-lg font-semibold text-ink">
                                    What I&rsquo;m focused on
                                </h3>
                                <p className="text-sm leading-relaxed text-ink-secondary">
                                    Shipping Homeberry, Dispersion, and Sentinel under M.F. Miller Supply Co.,
                                    running the whole web ecosystem on Cloudflare Pages, and building durable
                                    local-first systems across Swift 6 and Rust.
                                </p>
                            </div>
                            <Link
                                href="/now"
                                className="mt-5 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                            >
                                Read full /now →
                            </Link>
                        </div>

                        <div className="notebook-cell flex flex-col justify-between p-5 sm:p-6">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>/til</span>
                                </div>
                                <h3 className="font-editorial text-lg font-semibold text-ink">
                                    Recent field notes
                                </h3>
                                <ul className="space-y-2 text-sm text-ink-secondary">
                                    {recentTils.map((til) => (
                                        <li key={til.slug}>
                                            <Link
                                                href={`/til/${til.slug}`}
                                                className="hover:text-accent transition-colors"
                                            >
                                                {til.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Link
                                href="/til"
                                className="mt-5 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                            >
                                All {allTils.length} TIL logs →
                            </Link>
                        </div>

                        <div className="notebook-cell flex flex-col justify-between p-5 sm:p-6">
                            <div className="space-y-2.5">
                                <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                                    /uses
                                </p>
                                <h3 className="font-editorial text-lg font-semibold text-ink">
                                    Tools &amp; environment
                                </h3>
                                <p className="text-sm leading-relaxed text-ink-secondary">
                                    Apple Silicon macOS &amp; Arch Linux (Hyprland), Neovim, Ghostty, tmux,
                                    Zen Browser, Swift 6, Rust, TypeScript, UniFi networking, and self-hosted
                                    infrastructure.
                                </p>
                            </div>
                            <Link
                                href="/uses"
                                className="mt-5 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                            >
                                Explore /uses →
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
