/**
 * Pure scroll-progress calculation scoped strictly to the article prose element
 * (excluding the site footer so reaching the last paragraph hits 100%).
 */
export interface ArticleScrollMetrics {
    scrollY: number;
    viewportHeight: number;
    articleBottomDocumentY: number;
}

export function computeArticleProgressPercent({
    scrollY,
    viewportHeight,
    articleBottomDocumentY,
}: ArticleScrollMetrics): number {
    if (scrollY <= 0) {
        return 0;
    }
    const endScrollY = articleBottomDocumentY - viewportHeight * 0.85;
    if (endScrollY <= 0) {
        return 100;
    }
    return Math.min(100, Math.max(0, Math.round((scrollY / endScrollY) * 100)));
}

export function measureArticleScrollProgress(): { percent: number; scrollY: number } {
    const scrollY = window.scrollY;
    const viewportHeight = window.innerHeight;
    const articleBody = document.querySelector<HTMLElement>('[data-article-body="true"]');

    if (articleBody) {
        const rect = articleBody.getBoundingClientRect();
        const articleBottomDocumentY = rect.bottom + scrollY;
        return {
            percent: computeArticleProgressPercent({
                scrollY,
                viewportHeight,
                articleBottomDocumentY,
            }),
            scrollY,
        };
    }

    const scrollable = document.documentElement.scrollHeight - viewportHeight;
    const percent =
        scrollable <= 0 ? 0 : Math.min(100, Math.max(0, Math.round((scrollY / scrollable) * 100)));
    return { percent, scrollY };
}
