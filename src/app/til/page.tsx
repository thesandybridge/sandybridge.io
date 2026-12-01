import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { TilExplorer } from "@/components/til/TilExplorer";
import { getAllTilEntries } from "@/lib/content";

export const metadata: Metadata = {
    title: "TIL",
    description:
        "Short, practical engineering field notes on Neovim, Hyprland, tmux, shell pipelines, and systems tooling.",
};

export default function TilIndexPage() {
    const entries = getAllTilEntries().map((entry) => ({
        slug: entry.slug,
        title: entry.title,
        date: entry.date,
        description: entry.description,
        tags: entry.tags,
        draft: entry.draft,
    }));

    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="03 / Today I Learned"
                title="Short Field Notes"
                description="Bite-sized solutions, one-liners, and configuration gotchas captured before they evaporate."
                metaLabel="Entries"
                metaValue={`${entries.length} notes`}
            />

            <TilExplorer entries={entries} />
        </div>
    );
}
