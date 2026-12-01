import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProseEnhancer } from "@/components/ui/ProseEnhancer";
import { formatDisplayDate, getNowPage } from "@/lib/content";

export const metadata: Metadata = {
    title: "Now",
    description: "What Matt Miller (@thesandybridge) is currently focused on.",
};

export default async function NowPage() {
    const now = await getNowPage();

    return (
        <div className="mx-auto max-w-[var(--site-max-width)] px-4 py-10 sm:px-6 sm:py-14 space-y-10">
            <PageHeader
                sector="04 / Now"
                title={now.title}
                description={now.description}
                metaLabel="Updated"
                metaValue={formatDisplayDate(now.updatedAt)}
            />

            <ProseEnhancer>
                <div className="notebook-prose" dangerouslySetInnerHTML={{ __html: now.rendered.html }} />
            </ProseEnhancer>
        </div>
    );
}
