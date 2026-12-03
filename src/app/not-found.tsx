import Link from "next/link";
import { KbdChord } from "@/components/ui/Kbd";

export default function NotFound() {
    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-20 sm:px-6">
            <div className="max-w-xl space-y-5">
                <p className="section-kicker">404 / Not Found</p>
                <h1 className="font-editorial text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                    That page isn&rsquo;t on the bus.
                </h1>
                <p className="text-base leading-relaxed text-ink-secondary">
                    The link may have moved during the site rebuild, or the URL might be mistyped. Try
                    searching with <KbdChord keys={["⌘", "K"]} size="sm" className="mx-0.5 align-middle" /> or
                    jump back to one of the main sections below.
                </p>
                <div className="flex flex-wrap gap-3 pt-2 font-mono text-xs">
                    <Link
                        href="/"
                        className="rounded-[var(--radius-sm)] border border-accent-border bg-accent-fill px-4 py-2 text-accent-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_3px_rgba(0,0,0,0.22)] transition-all hover:brightness-110"
                    >
                        Home
                    </Link>
                    <Link
                        href="/blog"
                        className="rounded-[var(--radius-sm)] border border-border bg-surface px-4 py-2 text-ink-secondary hover:border-border-strong hover:text-ink"
                    >
                        Writing
                    </Link>
                    <Link
                        href="/portfolio"
                        className="rounded-[var(--radius-sm)] border border-border bg-surface px-4 py-2 text-ink-secondary hover:border-border-strong hover:text-ink"
                    >
                        Work Archive
                    </Link>
                </div>
            </div>
        </div>
    );
}
