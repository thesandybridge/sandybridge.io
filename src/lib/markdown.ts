import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { createHighlighter, type Highlighter } from "shiki";
import { unified } from "unified";

export interface TocHeading {
    id: string;
    text: string;
    level: 2 | 3;
}

export interface RenderedMarkdown {
    html: string;
    headings: TocHeading[];
    readingMinutes: number;
    wordCount: number;
    demoId: "sha3" | "raft" | "drag-tree" | null;
}

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighterInstance(): Promise<Highlighter> {
    if (!highlighterPromise) {
        highlighterPromise = createHighlighter({
            themes: ["vitesse-dark", "vitesse-light"],
            langs: [
                "typescript",
                "tsx",
                "javascript",
                "jsx",
                "rust",
                "go",
                "bash",
                "shell",
                "zsh",
                "json",
                "yaml",
                "toml",
                "html",
                "css",
                "sql",
                "lua",
                "php",
                "markdown",
                "ini",
                "dockerfile",
                "diff",
                "text",
            ],
        });
    }
    return highlighterPromise;
}

const LANG_ALIASES: Record<string, string> = {
    ts: "typescript",
    js: "javascript",
    rs: "rust",
    sh: "bash",
    conf: "ini",
    plaintext: "text",
    txt: "text",
};

function slugifyHeading(text: string): string {
    return text
        .toLowerCase()
        .replace(/[`*_~()[\]{}]/g, "")
        .replace(/[^a-z0-9\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
}

function stripLeadingTitle(markdown: string, title?: string): string {
    const trimmed = markdown.trimStart();
    const lines = trimmed.split("\n");
    const first = lines[0]?.trim() ?? "";
    if (!first.startsWith("# ")) {
        return markdown;
    }
    if (!title) {
        return lines.slice(1).join("\n").trimStart();
    }
    const h1Text = first.slice(2).trim().toLowerCase();
    const titleNorm = title.trim().toLowerCase();
    if (h1Text === titleNorm || titleNorm.includes(h1Text) || h1Text.includes(titleNorm)) {
        return lines.slice(1).join("\n").trimStart();
    }
    return markdown;
}

function detectAndStripDemo(markdown: string): { cleaned: string; demoId: RenderedMarkdown["demoId"] } {
    if (/<Sha3Demo\s*\/>/.test(markdown)) {
        return { cleaned: markdown.replace(/<Sha3Demo\s*\/>/g, ""), demoId: "sha3" };
    }
    if (/<RaftDemo\s*\/>/.test(markdown)) {
        return { cleaned: markdown.replace(/<RaftDemo\s*\/>/g, ""), demoId: "raft" };
    }
    if (/<DragTreeDemo\s*\/>/.test(markdown)) {
        return { cleaned: markdown.replace(/<DragTreeDemo\s*\/>/g, ""), demoId: "drag-tree" };
    }
    return { cleaned: markdown, demoId: null };
}

function extractHeadings(markdown: string): TocHeading[] {
    const headings: TocHeading[] = [];
    let inFence = false;
    for (const line of markdown.split("\n")) {
        if (line.trimStart().startsWith("```")) {
            inFence = !inFence;
            continue;
        }
        if (inFence) continue;
        const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
        if (!match) continue;
        const level = match[1]?.length === 2 ? 2 : 3;
        const rawText = (match[2] ?? "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*_]/g, "");
        headings.push({
            id: slugifyHeading(rawText),
            text: rawText,
            level,
        });
    }
    return headings;
}

function countWords(markdown: string): number {
    const stripped = markdown
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/`[^`]+`/g, " ")
        .replace(/[#>*_[\]()~-]/g, " ");
    const words = stripped.trim().split(/\s+/).filter(Boolean);
    return words.length;
}

function unescapeHtmlEntities(input: string): string {
    return input
        .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
        .replace(/&#([0-9]+);/g, (_m, dec: string) => String.fromCodePoint(Number.parseInt(dec, 10)))
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&");
}

async function highlightCodeBlocks(html: string): Promise<string> {
    const highlighter = await getHighlighterInstance();
    const loadedLangs = new Set(highlighter.getLoadedLanguages());
    const regex = /<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g;

    return html.replace(regex, (_match, rawLang: string | undefined, rawCode: string) => {
        const normalized = (rawLang || "text").toLowerCase().trim();
        const aliased = LANG_ALIASES[normalized] || normalized;
        const lang = loadedLangs.has(aliased) ? aliased : "text";
        const code = unescapeHtmlEntities(rawCode).replace(/\n$/, "");

        try {
            return highlighter.codeToHtml(code, {
                lang,
                themes: {
                    dark: "vitesse-dark",
                    light: "vitesse-light",
                },
                defaultColor: false,
            });
        } catch {
            return `<pre><code class="language-text">${rawCode}</code></pre>`;
        }
    });
}

function wrapTables(html: string): string {
    return html.replace(/<table\b[^>]*>[\s\S]*?<\/table>/g, (tableHtml) => {
        return `<div class="studio-table-wrap" tabindex="0">${tableHtml}</div>`;
    });
}

export async function renderMarkdown(rawMarkdown: string, title?: string): Promise<RenderedMarkdown> {
    const { cleaned: withoutDemo, demoId } = detectAndStripDemo(rawMarkdown);
    const cleaned = stripLeadingTitle(withoutDemo, title);
    const headings = extractHeadings(cleaned);
    const wordCount = countWords(cleaned);
    const readingMinutes = Math.max(1, Math.round(wordCount / 220));

    const file = await unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype, { allowDangerousHtml: true })
        .use(rehypeRaw)
        .use(rehypeSlug)
        .use(rehypeAutolinkHeadings, {
            behavior: "wrap",
            properties: { className: ["heading-anchor"] },
        })
        .use(rehypeStringify, { allowDangerousHtml: true })
        .process(cleaned);

    const html = wrapTables(await highlightCodeBlocks(String(file)));

    return {
        html,
        headings,
        readingMinutes,
        wordCount,
        demoId,
    };
}
