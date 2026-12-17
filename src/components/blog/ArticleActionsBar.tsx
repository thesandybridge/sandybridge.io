"use client";

import { Button } from "@mfmiller-supply-co/ui/primitives";
import { Bookmark, BookmarkCheck, Check, FileText } from "lucide-react";
import { useEffect, useState } from "react";
import { ArticleShareMenu } from "@/components/blog/ArticleShareMenu";
import { usePreferences } from "@/components/layout/PreferencesProvider";

export interface ArticleActionsBarProps {
    slug: string;
    title: string;
    summary: string;
}

export function ArticleActionsBar({ slug, title, summary }: ArticleActionsBarProps) {
    const { bookmarkedSlugs, toggleBookmark } = usePreferences();
    const isBookmarked = bookmarkedSlugs.includes(slug);
    const [copyingMd, setCopyingMd] = useState(false);
    const [copiedMd, setCopiedMd] = useState(false);

    useEffect(() => {
        if (!copiedMd) {
            return;
        }
        const timer = window.setTimeout(() => setCopiedMd(false), 1800);
        return () => window.clearTimeout(timer);
    }, [copiedMd]);

    const handleQuickCopyMarkdown = async () => {
        if (copyingMd || typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
            return;
        }
        setCopyingMd(true);
        try {
            const res = await fetch(`/md/blog/${encodeURIComponent(slug)}.md`, {
                headers: { Accept: "text/markdown, text/plain" },
            });
            if (!res.ok) {
                return;
            }
            const markdown = await res.text();
            await navigator.clipboard.writeText(markdown);
            setCopiedMd(true);
        } catch {
            // Keep interaction calm if clipboard or network fails.
        } finally {
            setCopyingMd(false);
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-2" data-no-print="true">
            <Button
                type="button"
                variant={isBookmarked ? "primary" : "secondary"}
                size="sm"
                aria-pressed={isBookmarked}
                onClick={() => toggleBookmark(slug)}
                data-testid="bookmark-article-btn"
            >
                {isBookmarked ? (
                    <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                    <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isBookmarked ? "Saved Locally" : "Save Locally"}
            </Button>

            <ArticleShareMenu
                slug={slug}
                title={title}
                summary={summary}
                align="left"
                placement="bottom"
                variant="button"
                testIdPrefix="article-header-share"
            />

            <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={copyingMd}
                onClick={() => {
                    void handleQuickCopyMarkdown();
                }}
                data-testid="copy-article-markdown-btn"
            >
                {copiedMd ? (
                    <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                ) : (
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {copyingMd ? "Copying…" : copiedMd ? "Copied Markdown" : "Copy Markdown"}
            </Button>
        </div>
    );
}
