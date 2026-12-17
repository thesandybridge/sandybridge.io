export type ArticleReactionKey = "helpful" | "insightful" | "craft" | "fire";

export interface ArticleReactionDefinition {
    key: ArticleReactionKey;
    emoji: string;
    label: string;
}

export const ARTICLE_REACTIONS: readonly ArticleReactionDefinition[] = [
    { key: "helpful", emoji: "👍", label: "Helpful" },
    { key: "insightful", emoji: "💡", label: "Insightful" },
    { key: "craft", emoji: "🛠️", label: "Craft" },
    { key: "fire", emoji: "🔥", label: "Resonated" },
] as const;

export type ArticleReactionCounts = Record<ArticleReactionKey, number>;

export const EMPTY_REACTION_COUNTS: ArticleReactionCounts = {
    helpful: 0,
    insightful: 0,
    craft: 0,
    fire: 0,
};

export interface ArticleReactionsApiResponse {
    ok: boolean;
    slug?: string;
    counts?: Partial<ArticleReactionCounts>;
    viewerReactions?: ArticleReactionKey[];
    storageConfigured?: boolean;
    message?: string;
}

export interface ArticleReactionsBatchApiResponse {
    ok: boolean;
    bySlug?: Record<string, ArticleReactionCounts>;
    storageConfigured?: boolean;
    message?: string;
}
