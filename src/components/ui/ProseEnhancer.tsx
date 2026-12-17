"use client";

import { ImageLightbox } from "@mfmiller-supply-co/ui/overlays";

/**
 * Wraps server-rendered Markdown prose with `[data-article-body="true"]` and
 * attaches `@mfmiller-supply-co/ui`'s zoomable ImageLightbox + one-tap `<pre>`
 * code copy buttons across blog posts, portfolio writeups, and TIL notes.
 */
export function ProseEnhancer({ children }: { children: React.ReactNode }) {
    return (
        <div data-article-body="true" className="min-w-0 w-full">
            {children}
            <ImageLightbox containerSelector='[data-article-body="true"]' enhanceCodeCopy />
        </div>
    );
}
