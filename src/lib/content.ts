import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { type RenderedMarkdown, renderMarkdown } from "./markdown";

const CONTENT_ROOT = path.join(process.cwd(), "content");

const dateSchema = z.preprocess((val) => {
    if (val instanceof Date) {
        return val.toISOString().slice(0, 10);
    }
    if (typeof val === "string") {
        return val.trim();
    }
    return "";
}, z.string());

const optionalDateSchema = z.preprocess((val) => {
    if (val === undefined || val === null) {
        return undefined;
    }
    if (val instanceof Date) {
        return val.toISOString().slice(0, 10);
    }
    if (typeof val === "string") {
        const trimmed = val.trim();
        return trimmed.length > 0 ? trimmed : undefined;
    }
    return undefined;
}, z.string().optional());

const blogFrontmatterSchema = z.object({
    title: z.string().min(1),
    date: dateSchema.refine((d) => d.length >= 4, "Blog post requires a date"),
    updated: optionalDateSchema,
    revisionNote: z.string().optional(),
    description: z.string().default(""),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    series: z.string().optional(),
    seriesOrder: z.number().optional(),
});

const portfolioFrontmatterSchema = z.object({
    title: z.string().min(1),
    date: dateSchema.default("2025-01-01"),
    description: z.string().default(""),
    tags: z.array(z.string()).default([]),
    category: z.enum(["systems", "cli", "web", "library", "visualization"]).default("web"),
    featured: z.boolean().default(false),
    work: z.boolean().default(false),
    archived: z.boolean().default(false),
    draft: z.boolean().default(false),
    image: z.string().optional(),
    github: z.string().url().optional(),
    npm: z.string().url().optional(),
    url: z.string().url().optional(),
    blog: z.string().optional(),
});

const tilFrontmatterSchema = z.object({
    title: z.string().min(1),
    date: dateSchema.default("2026-01-01"),
    description: z.string().default(""),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
});

export interface BlogPostMeta {
    slug: string;
    title: string;
    date: string;
    updated?: string;
    revisionNote?: string;
    description: string;
    tags: string[];
    draft: boolean;
    series?: string;
    seriesOrder?: number;
    readingMinutes: number;
    rawMarkdown: string;
}

export interface PortfolioItemMeta {
    slug: string;
    title: string;
    date: string;
    description: string;
    tags: string[];
    category: "systems" | "cli" | "web" | "library" | "visualization";
    featured: boolean;
    work: boolean;
    archived: boolean;
    draft: boolean;
    image?: string;
    github?: string;
    npm?: string;
    url?: string;
    blog?: string;
    hasDemo: boolean;
    rawMarkdown: string;
}

export interface TilEntryMeta {
    slug: string;
    title: string;
    date: string;
    description: string;
    tags: string[];
    draft: boolean;
    rawMarkdown: string;
}

function estimateReadingMinutes(markdown: string): number {
    const words = markdown
        .replace(/```[\s\S]*?```/g, " ")
        .trim()
        .split(/\s+/)
        .filter(Boolean).length;
    return Math.max(1, Math.round(words / 220));
}

function listMarkdownFiles(dir: string): string[] {
    if (!fs.existsSync(dir)) {
        return [];
    }
    return fs
        .readdirSync(dir, { withFileTypes: true })
        .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
        .map((entry) => entry.name)
        .sort();
}

export function getAllBlogPosts(options?: { includeDrafts?: boolean }): BlogPostMeta[] {
    const includeDrafts = options?.includeDrafts ?? false;
    const files = listMarkdownFiles(CONTENT_ROOT);
    const posts: BlogPostMeta[] = [];

    for (const file of files) {
        const fullPath = path.join(CONTENT_ROOT, file);
        const raw = fs.readFileSync(fullPath, "utf8");
        const parsed = matter(raw);
        if (!parsed.data || Object.keys(parsed.data).length === 0) {
            continue;
        }
        const meta = blogFrontmatterSchema.parse(parsed.data);
        if (meta.draft && !includeDrafts) {
            continue;
        }
        posts.push({
            slug: file.replace(/\.md$/, ""),
            ...meta,
            readingMinutes: estimateReadingMinutes(parsed.content),
            rawMarkdown: parsed.content,
        });
    }

    return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getBlogPostBySlug(
    slug: string,
): Promise<(BlogPostMeta & { rendered: RenderedMarkdown }) | null> {
    const decodedSlug = decodeURIComponent(slug);
    const post = getAllBlogPosts().find((p) => p.slug === decodedSlug || p.slug === slug);
    if (!post) {
        return null;
    }
    const rendered = await renderMarkdown(post.rawMarkdown, post.title);
    return { ...post, rendered };
}

export function getAllBlogTags(): Array<{ tag: string; count: number }> {
    const counts = new Map<string, number>();
    for (const post of getAllBlogPosts()) {
        for (const tag of post.tags) {
            const normalized = tag.toLowerCase();
            counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
        }
    }
    return Array.from(counts.entries())
        .map(([tag, count]) => ({ tag, count }))
        .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getAllPortfolioItems(options?: { includeDrafts?: boolean }): PortfolioItemMeta[] {
    const includeDrafts = options?.includeDrafts ?? false;
    const dir = path.join(CONTENT_ROOT, "portfolio");
    const files = listMarkdownFiles(dir);
    const items: PortfolioItemMeta[] = [];

    for (const file of files) {
        const raw = fs.readFileSync(path.join(dir, file), "utf8");
        const parsed = matter(raw);
        const meta = portfolioFrontmatterSchema.parse(parsed.data);
        if (meta.draft && !includeDrafts) {
            continue;
        }
        const hasDemo = /<(Sha3Demo|RaftDemo|DragTreeDemo)\s*\/>/.test(parsed.content);
        items.push({
            slug: file.replace(/\.md$/, ""),
            ...meta,
            hasDemo,
            rawMarkdown: parsed.content,
        });
    }

    return items.sort((a, b) => {
        if (a.featured !== b.featured) {
            return a.featured ? -1 : 1;
        }
        return b.date.localeCompare(a.date);
    });
}

export async function getPortfolioItemBySlug(
    slug: string,
): Promise<(PortfolioItemMeta & { rendered: RenderedMarkdown }) | null> {
    const item = getAllPortfolioItems().find((p) => p.slug === slug);
    if (!item) {
        return null;
    }
    const rendered = await renderMarkdown(item.rawMarkdown, item.title);
    return { ...item, rendered };
}

export function getAllTilEntries(options?: { includeDrafts?: boolean }): TilEntryMeta[] {
    const includeDrafts = options?.includeDrafts ?? false;
    const dir = path.join(CONTENT_ROOT, "til");
    const files = listMarkdownFiles(dir);
    const entries: TilEntryMeta[] = [];

    for (const file of files) {
        const raw = fs.readFileSync(path.join(dir, file), "utf8");
        const parsed = matter(raw);
        const meta = tilFrontmatterSchema.parse(parsed.data);
        if (meta.draft && !includeDrafts) {
            continue;
        }
        entries.push({
            slug: file.replace(/\.md$/, ""),
            ...meta,
            rawMarkdown: parsed.content,
        });
    }

    return entries.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

export async function getTilEntryBySlug(
    slug: string,
): Promise<(TilEntryMeta & { rendered: RenderedMarkdown }) | null> {
    const entry = getAllTilEntries().find((t) => t.slug === slug);
    if (!entry) {
        return null;
    }
    const rendered = await renderMarkdown(entry.rawMarkdown, entry.title);
    return { ...entry, rendered };
}

export async function getNowPage(): Promise<{
    title: string;
    description: string;
    updatedAt: string;
    rendered: RenderedMarkdown;
    rawMarkdown: string;
}> {
    const filePath = path.join(CONTENT_ROOT, "pages", "now.md");
    const raw = fs.readFileSync(filePath, "utf8");
    const parsed = matter(raw);
    const title = typeof parsed.data.title === "string" ? parsed.data.title : "Now";
    const description =
        typeof parsed.data.description === "string" ? parsed.data.description : "What I am focused on now.";
    const updatedAt =
        parsed.data.updatedAt instanceof Date
            ? parsed.data.updatedAt.toISOString().slice(0, 10)
            : typeof parsed.data.updatedAt === "string"
              ? parsed.data.updatedAt
              : "2026-12-01";
    const rendered = await renderMarkdown(parsed.content, title);
    return { title, description, updatedAt, rendered, rawMarkdown: parsed.content };
}

export function formatDisplayDate(dateStr: string): string {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
    if (!match) {
        return dateStr;
    }
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const d = new Date(Date.UTC(year, month, day));
    return d.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
    });
}
