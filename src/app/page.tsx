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
            {/* Precision architectural grid backdrop behind hero */}
            <div
                aria-hidden="true"
                className="hero-grid-bg pointer-events-none absolute inset-x-0 top-0 h-[36rem]"
            />

            <div className="relative mx-auto max-w-[var(--site-max-width)] px-4 sm:px-6">
                {/* Architectural Hero + Sandy Bridge Ring-Bus Schematic */}
                <section className="pt-12 pb-14 sm:pt-20 sm:pb-20">
                    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
                        <div className="min-w-0 lg:col-span-7">
                            <div
                                style={{ ["--stagger-delay" as string]: "0ms" }}
                                className="glass-panel sb-stagger inline-flex max-w-full items-center gap-2.5 rounded-full px-3.5 py-1.5 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-secondary"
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

                            <h1
                                style={{ ["--stagger-delay" as string]: "45ms" }}
                                className="font-editorial hero-display-gradient sb-stagger mt-7 text-[clamp(2.85rem,8vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
                            >
                                Matt Miller
                            </h1>

                            <p
                                style={{ ["--stagger-delay" as string]: "90ms" }}
                                className="sb-stagger mt-6 max-w-2xl text-[1.06rem] leading-relaxed text-ink-secondary sm:text-[1.18rem]"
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
                                I build local-first native Apple apps, Rust infrastructure, and web software.{" "}
                                <span className="text-ink">sandybridge.io</span> is my personal alter-ego,
                                engineering notebook, and open project archive.
                            </p>

                            <div
                                style={{ ["--stagger-delay" as string]: "135ms" }}
                                className="sb-stagger mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
                            >
                                <Link
                                    href="/blog"
                                    className="group inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-accent-border bg-accent-fill px-5 text-base font-medium text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.22)] transition-all duration-200 hover:brightness-110 active:scale-[0.985] sm:min-h-0 sm:h-10 sm:w-auto sm:text-sm"
                                >
                                    <span>Read Writing</span>
                                    <ArrowRight
                                        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <Link
                                    href="/portfolio"
                                    className="glass-panel inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] px-5 text-base font-medium text-ink transition-all duration-200 hover:border-border-strong hover:bg-surface-subtle/80 active:scale-[0.985] sm:min-h-0 sm:h-10 sm:w-auto sm:text-sm"
                                >
                                    <span>Work Archive ({allPortfolio.length})</span>
                                </Link>
                                <a
                                    href={SITE.studio.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[50px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-sm)] border border-pine-border bg-pine-soft px-5 text-base font-medium text-pine transition-all duration-200 hover:border-pine hover:bg-[color-mix(in_srgb,var(--pine)_16%,transparent)] active:scale-[0.985] sm:min-h-0 sm:h-10 sm:w-auto sm:text-sm"
                                >
                                    <span>M.F. Miller Supply Co.</span>
                                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                                </a>
                            </div>

                            <div
                                style={{ ["--stagger-delay" as string]: "175ms" }}
                                className="sb-stagger mt-5"
                            >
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
                        className="glass-panel sb-stagger mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl bg-border sm:mt-16 lg:grid-cols-4"
                    >
                        <div className="min-w-0 bg-surface/90 px-4 py-3.5 sm:px-5 sm:py-4">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                Alter-Ego
                            </dt>
                            <dd className="mt-1 break-words font-mono text-xs text-accent">
                                @{SITE.handle} · Est. 2011
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/90 px-4 py-3.5 sm:px-5 sm:py-4">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                Studio
                            </dt>
                            <dd className="mt-1 break-words font-mono text-xs text-pine">
                                M.F. Miller Supply Co.
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/90 px-4 py-3.5 sm:px-5 sm:py-4">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                Core Stack
                            </dt>
                            <dd className="mt-1 break-words font-mono text-xs text-ink">
                                Swift 6 · Rust · WASM · TS
                            </dd>
                        </div>
                        <div className="min-w-0 bg-surface/90 px-4 py-3.5 sm:px-5 sm:py-4">
                            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.12em] text-ink-muted">
                                Posture
                            </dt>
                            <dd className="mt-1 break-words font-mono text-xs text-ink">
                                Zero Trackers · Agent Ready
                            </dd>
                        </div>
                    </dl>
                </section>

                {/* 01 / Ecosystem — M.F. Miller Supply Co. */}
                <section
                    aria-labelledby="ecosystem-heading"
                    className="border-t border-border py-14 sm:py-20"
                >
                    <div className="flex flex-col gap-2 pb-10 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2
                                id="ecosystem-heading"
                                className="font-mono text-[0.76rem] uppercase tracking-[0.1em] text-pine md:text-[0.72rem] md:tracking-[0.11em]"
                            >
                                01 / Ecosystem · M.F. Miller Supply Co.
                            </h2>
                            <p className="mt-2 font-editorial text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                                Where my commercial &amp; studio software lives.
                            </p>
                        </div>
                        <a
                            href={SITE.studio.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-pine transition-colors hover:text-ink sm:min-h-0"
                        >
                            <span>Visit mfmillersupplyco.com</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] sm:grid-cols-2 lg:grid-cols-4">
                        {SITE.ecosystem.map((prop) => (
                            <a
                                key={prop.name}
                                href={prop.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="notebook-cell group flex flex-col justify-between p-6 transition-colors hover:bg-surface-subtle/50"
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
                                            className="h-4 w-4 text-ink-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                                            aria-hidden="true"
                                        />
                                    </div>
                                    <div>
                                        <h3 className="font-editorial text-lg font-semibold text-ink transition-colors group-hover:text-accent">
                                            {prop.name}
                                        </h3>
                                        <p className="mt-0.5 font-mono text-[0.72rem] text-ink-muted">
                                            {prop.role}
                                        </p>
                                    </div>
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {prop.summary}
                                    </p>
                                </div>
                                <p className="mt-5 truncate border-t border-border/70 pt-3.5 font-mono text-[0.72rem] text-ink-muted group-hover:text-ink">
                                    {prop.displayUrl}
                                </p>
                            </a>
                        ))}
                    </div>
                </section>

                {/* 02 / Recent Writing */}
                <section aria-labelledby="writing-heading" className="border-t border-border py-14 sm:py-20">
                    <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 id="writing-heading" className="section-kicker">
                                02 / Writing
                            </h2>
                            <p className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                Essays, opinions &amp; engineering notes.
                            </p>
                        </div>
                        <Link
                            href="/blog"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                        >
                            <span>All {allPosts.length} posts &amp; RSS</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="notebook-bento divide-y divide-border overflow-hidden rounded-2xl shadow-[var(--shadow-glass)]">
                        {recentPosts.map((post, idx) => (
                            <article
                                key={post.slug}
                                className="notebook-cell grid gap-2 p-5 transition-colors hover:bg-surface-subtle/45 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-6 sm:py-6"
                            >
                                <div className="space-y-0.5 font-mono text-xs sm:col-span-3">
                                    <div className="text-[0.68rem] uppercase tracking-[0.14em] text-accent">
                                        No. 0{idx + 1}
                                    </div>
                                    <time dateTime={post.date} className="block text-ink-muted">
                                        {formatDisplayDate(post.date)}
                                    </time>
                                </div>

                                <div className="min-w-0 sm:col-span-7">
                                    <h3 className="font-editorial text-xl font-semibold text-ink sm:text-[1.35rem]">
                                        <Link
                                            href={`/blog/${post.slug}`}
                                            className="transition-colors hover:text-accent"
                                        >
                                            {post.title}
                                        </Link>
                                    </h3>
                                    {post.description && (
                                        <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                                            {post.description}
                                        </p>
                                    )}
                                </div>

                                <div className="font-mono text-xs uppercase text-ink-muted sm:col-span-2 sm:text-right">
                                    {post.readingMinutes} min
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* 03 / Selected Personal Work & Live WASM Demos */}
                <section aria-labelledby="work-heading" className="border-t border-border py-14 sm:py-20">
                    <div className="flex flex-col gap-2 pb-8 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 id="work-heading" className="section-kicker">
                                03 / Personal Archive
                            </h2>
                            <p className="mt-2 max-w-2xl font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                                Selected builds, Rust tooling &amp; live browser demos.
                            </p>
                        </div>
                        <Link
                            href="/portfolio"
                            className="inline-flex min-h-[40px] items-center gap-1.5 font-mono text-xs text-ink-muted transition-colors hover:text-accent sm:min-h-0"
                        >
                            <span>View all {allPortfolio.length}</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] md:grid-cols-2">
                        {selectedWork.map((item) => (
                            <Link
                                key={item.slug}
                                href={`/portfolio/${item.slug}`}
                                className="notebook-cell group flex flex-col justify-between p-6 transition-colors hover:bg-surface-subtle/50 sm:p-7"
                            >
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between gap-2 font-mono text-[0.7rem] uppercase tracking-[0.11em]">
                                        <span className="text-ink-muted">
                                            {item.category} · {item.date.slice(0, 4)}
                                        </span>
                                        {item.hasDemo && (
                                            <span className="inline-flex items-center gap-1 rounded border border-accent-border bg-accent-soft px-2 py-0.5 text-accent">
                                                <Sparkles className="h-3 w-3" aria-hidden="true" />
                                                Interactive Demo
                                            </span>
                                        )}
                                    </div>
                                    <h3 className="font-editorial text-xl font-semibold text-ink transition-colors group-hover:text-accent sm:text-[1.3rem]">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm leading-relaxed text-ink-secondary">
                                        {item.description}
                                    </p>
                                </div>
                                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3.5">
                                    <div className="flex flex-wrap gap-2">
                                        {item.tags.slice(0, 3).map((tag) => (
                                            <span
                                                key={tag}
                                                className="font-mono text-[0.7rem] text-ink-muted"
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
                <section
                    aria-labelledby="workbench-heading"
                    className="border-t border-border py-14 sm:py-20"
                >
                    <div className="pb-8">
                        <h2 id="workbench-heading" className="section-kicker">
                            04 / Workbench
                        </h2>
                        <p className="mt-2 font-editorial text-2xl font-semibold text-ink sm:text-3xl">
                            Now, TIL &amp; daily tools.
                        </p>
                    </div>

                    <div className="notebook-bento grid gap-px overflow-hidden rounded-2xl shadow-[var(--shadow-glass)] lg:grid-cols-3">
                        <div className="notebook-cell flex flex-col justify-between p-6 sm:p-7">
                            <div className="space-y-3">
                                <span className="inline-flex rounded border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[0.68rem] font-medium tracking-[0.12em] text-accent">
                                    /now
                                </span>
                                <h3 className="font-editorial text-xl font-semibold text-ink">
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
                                className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                            >
                                Read full /now →
                            </Link>
                        </div>

                        <div className="notebook-cell flex flex-col justify-between p-6 sm:p-7">
                            <div className="space-y-3">
                                <span className="inline-flex items-center gap-1.5 rounded border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[0.68rem] font-medium tracking-[0.12em] text-accent">
                                    <Terminal className="h-3 w-3" aria-hidden="true" />
                                    /til
                                </span>
                                <h3 className="font-editorial text-xl font-semibold text-ink">
                                    Recent field notes
                                </h3>
                                <ul className="space-y-2.5 text-sm text-ink-secondary">
                                    {recentTils.map((til) => (
                                        <li key={til.slug}>
                                            <Link
                                                href={`/til/${til.slug}`}
                                                className="transition-colors hover:text-accent"
                                            >
                                                {til.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <Link
                                href="/til"
                                className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
                            >
                                All {allTils.length} TIL logs →
                            </Link>
                        </div>

                        <div className="notebook-cell flex flex-col justify-between p-6 sm:p-7">
                            <div className="space-y-3">
                                <span className="inline-flex rounded border border-accent-border bg-accent-soft px-2 py-0.5 font-mono text-[0.68rem] font-medium tracking-[0.12em] text-accent">
                                    /uses
                                </span>
                                <h3 className="font-editorial text-xl font-semibold text-ink">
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
                                className="mt-6 inline-flex items-center gap-1 font-mono text-xs text-accent hover:underline underline-offset-4"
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
