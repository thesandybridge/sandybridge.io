import { ArrowUpRight, Mail } from "lucide-react";
import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
    title: "Contact",
    description:
        "Get in touch with Matt Miller (@thesandybridge) via email or the direct correspondence form.",
};

export default function ContactPage() {
    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="06 / Contact"
                title="Write a Note"
                description="Questions about an essay, a Rust/Apple systems problem, an open-source repo, or M.F. Miller Supply Co. — send a message below or write directly."
                metaLabel="Direct"
                metaValue={SITE.email}
            />

            <div className="grid gap-10 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-7">
                    <ContactForm />
                </div>

                <aside className="min-w-0 space-y-6 lg:col-span-5">
                    <div className="glass-panel rounded-[var(--radius-lg)] p-6 space-y-4">
                        <p className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-accent">
                            Direct Channels
                        </p>
                        <div className="space-y-3 text-sm">
                            <div>
                                <p className="font-mono text-[0.68rem] uppercase text-ink-muted">Email</p>
                                <a
                                    href={`mailto:${SITE.email}`}
                                    className="mt-1 inline-flex items-center gap-2 font-mono text-sm text-ink underline decoration-border-strong underline-offset-4 hover:text-accent hover:decoration-accent"
                                >
                                    <Mail className="h-4 w-4 text-accent" aria-hidden="true" />
                                    {SITE.email}
                                </a>
                            </div>

                            <div className="border-t border-border pt-3">
                                <p className="font-mono text-[0.68rem] uppercase text-ink-muted">
                                    Studio Inquiries
                                </p>
                                <p className="mt-1 text-ink-secondary">
                                    For Homeberry, Dispersion, or Sentinel correspondence, you can also write
                                    via{" "}
                                    <a
                                        href={`${SITE.studio.url}/contact`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-pine underline decoration-pine-border underline-offset-4 hover:decoration-pine"
                                    >
                                        mfmillersupplyco.com/contact
                                    </a>{" "}
                                    &mdash; both land in the same inbox.
                                </p>
                            </div>

                            <div className="border-t border-border pt-3">
                                <p className="font-mono text-[0.68rem] uppercase text-ink-muted">Elsewhere</p>
                                <ul className="mt-2 space-y-1.5 font-mono text-xs">
                                    {SITE.socials.map((social) => (
                                        <li key={social.label}>
                                            <a
                                                href={social.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5 break-all text-ink-secondary transition-colors hover:text-accent"
                                            >
                                                <span>{social.label}</span>
                                                <span className="text-ink-muted">({social.handle})</span>
                                                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
