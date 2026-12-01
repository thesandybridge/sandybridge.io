import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { BlogPostMeta, PortfolioItemMeta, TilEntryMeta } from "../src/lib/content";
import { SITE } from "../src/lib/site";

export interface AgentContentBundle {
    posts: BlogPostMeta[];
    portfolio: PortfolioItemMeta[];
    tils: TilEntryMeta[];
    now: {
        title: string;
        description: string;
        updatedAt: string;
        rawMarkdown: string;
    };
}

function yamlString(value: string): string {
    return JSON.stringify(value);
}

function writeText(filePath: string, body: string): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${body.trimEnd()}\n`, "utf8");
}

function writeJson(filePath: string, data: unknown): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, `${JSON.stringify(data, null, 4)}\n`, "utf8");
}

function renderMarkdownDoc(meta: {
    title: string;
    description: string;
    url: string;
    updated: string;
    body: string;
}): string {
    return `---
title: ${yamlString(meta.title)}
description: ${yamlString(meta.description)}
url: ${yamlString(meta.url)}
updated: ${yamlString(meta.updated)}
---

${meta.body.trim()}
`;
}

export function generateAgentArtifacts(
    content: AgentContentBundle,
    publicDir: string,
    siteUrl: string,
    updatedDate: string,
): { markdownPages: number; wellKnownFiles: number } {
    const mdDir = path.join(publicDir, "md");
    const wellKnownDir = path.join(publicDir, ".well-known");

    // Clean md/ so removed or draft pages can never linger
    fs.rmSync(mdDir, { recursive: true, force: true });
    fs.mkdirSync(mdDir, { recursive: true });

    let markdownPages = 0;
    const emitPage = (relPath: string, meta: Parameters<typeof renderMarkdownDoc>[0]) => {
        writeText(path.join(mdDir, relPath), renderMarkdownDoc(meta));
        markdownPages += 1;
    };

    const { posts, portfolio, tils, now } = content;

    // 1. Homepage (/md/index.md)
    emitPage("index.md", {
        title: `${SITE.name} — ${SITE.author}`,
        description: SITE.description,
        url: `${siteUrl}/`,
        updated: updatedDate,
        body: `# ${SITE.name} — ${SITE.author} (@${SITE.handle})

> ${SITE.tagline}

Software engineer, systems builder, and founder of [${SITE.studio.name}](${SITE.studio.url}) in ${SITE.location}. \`sandybridge.io\` is my personal alter-ego, engineering notebook, and open project archive.

## Ecosystem (${SITE.studio.name})
${SITE.ecosystem.map((p) => `- **[${p.name}](${p.url})** (\`${p.badge}\`) — ${p.summary}`).join("\n")}

## Recent Writing
${posts
    .slice(0, 5)
    .map((p) => `- **[${p.title}](${siteUrl}/blog/${p.slug})** (${p.date}) — ${p.description}`)
    .join("\n")}

## Contact & Discovery
- Direct Email: \`${SITE.email}\`
- Correspondence Form: ${siteUrl}/contact
- GitHub: https://github.com/${SITE.handle}
- Studio Hub: ${SITE.studio.url}
- LLM Directory: ${siteUrl}/llms.txt
- Full LLM Compendium: ${siteUrl}/llms-full.txt
- API Catalog (RFC 9727): ${siteUrl}/.well-known/api-catalog
`,
    });

    // 2. Writing index + individual essays
    emitPage("blog.md", {
        title: `Writing · ${SITE.name}`,
        description: "Essays, engineering notes, Rust/WASM architecture, and occasional fiction.",
        url: `${siteUrl}/blog`,
        updated: posts[0]?.date ?? updatedDate,
        body: `# Writing

${posts
    .map(
        (p) =>
            `- **[${p.title}](${siteUrl}/blog/${p.slug})** (${p.date} · ${p.readingMinutes} min read) — ${p.description}`,
    )
    .join("\n")}
`,
    });

    for (const post of posts) {
        emitPage(path.join("blog", `${post.slug}.md`), {
            title: post.title,
            description: post.description || SITE.description,
            url: `${siteUrl}/blog/${post.slug}`,
            updated: post.date,
            body: `# ${post.title}

- **Date:** ${post.date}
- **Tags:** ${post.tags.join(", ")}
- **Reading time:** ${post.readingMinutes} min

${post.rawMarkdown.trim()}
`,
        });
    }

    // 3. Work archive index + individual projects
    emitPage("portfolio.md", {
        title: `Work Archive · ${SITE.name}`,
        description: "Personal projects, Rust CLI tools, systems prototypes, and browser WASM demos.",
        url: `${siteUrl}/portfolio`,
        updated: updatedDate,
        body: `# Work Archive

Active commercial studio products live at [${SITE.studio.name}](${SITE.studio.url}/products).

${portfolio
    .map((item) => {
        const flags = [
            item.category,
            item.date.slice(0, 4),
            item.hasDemo ? "interactive demo" : null,
            item.archived ? "archived" : null,
        ]
            .filter(Boolean)
            .join(" · ");
        return `- **[${item.title}](${siteUrl}/portfolio/${item.slug})** (\`${flags}\`) — ${item.description}`;
    })
    .join("\n")}
`,
    });

    for (const item of portfolio) {
        const links = [
            item.github ? `- **Source:** ${item.github}` : null,
            item.npm ? `- **npm:** ${item.npm}` : null,
            item.url && !item.archived ? `- **Live URL:** ${item.url}` : null,
            item.blog ? `- **Build story:** ${siteUrl}${item.blog}` : null,
        ]
            .filter(Boolean)
            .join("\n");

        emitPage(path.join("portfolio", `${item.slug}.md`), {
            title: item.title,
            description: item.description || SITE.description,
            url: `${siteUrl}/portfolio/${item.slug}`,
            updated: item.date,
            body: `# ${item.title}

- **Category:** ${item.category}
- **Date:** ${item.date}
- **Tags:** ${item.tags.join(", ")}
${links ? `${links}\n` : ""}
${item.rawMarkdown.trim()}
`,
        });
    }

    // 4. TIL index + individual TIL entries
    emitPage("til.md", {
        title: `TIL · ${SITE.name}`,
        description: "Short engineering field notes on Neovim, Hyprland, tmux, and shell workflows.",
        url: `${siteUrl}/til`,
        updated: tils[0]?.date ?? updatedDate,
        body: `# Today I Learned

${tils.map((t) => `- **[${t.title}](${siteUrl}/til/${t.slug})** (${t.date}) — ${t.description}`).join("\n")}
`,
    });

    for (const til of tils) {
        emitPage(path.join("til", `${til.slug}.md`), {
            title: til.title,
            description: til.description || SITE.description,
            url: `${siteUrl}/til/${til.slug}`,
            updated: til.date,
            body: `# ${til.title}

- **Date:** ${til.date}
- **Tags:** ${til.tags.join(", ")}

${til.rawMarkdown.trim()}
`,
        });
    }

    // 5. Standalone pages (/now, /uses, /colophon, /contact)
    const usesBody = `# Workbench & Daily Stack

- **OS:** macOS (Apple Silicon) for native Apple development (Swift 6, SwiftUI, Metal, Vision) and Arch Linux + Hyprland (Waybar, Walker, Mako) for Linux tinkering.
- **Homelab:** UniFi networking, local NAS storage, Proxmox/Docker hosts, and Sentinel (Apache-2.0 Rust household command center).
- **Editor & Terminal:** Neovim (custom Lua with lazy.nvim, LSP, Treesitter, Telescope, Harpoon, Oil.nvim), Ghostty, tmux (Ctrl-a prefix), Zen Browser.
- **CLI Staples:** ripgrep, fzf, fd, eza, zoxide, lazygit, and custom Rust CLIs.
- **Languages & Stack:** Rust, Swift 6, TypeScript, Next.js 16, Tailwind CSS v4, Zod, Oxfmt, Oxlint.
- **Cloud & Email:** Cloudflare (DNS, Pages, Pages Functions, D1, Turnstile, Email Routing), ProtonMail, GitHub.
`;

    const colophonBody = `# Colophon

\`sandybridge.io\` (v3) is built as a static-first sibling to [${SITE.studio.name}](${SITE.studio.url}).

- **Framework:** Next.js 16 App Router (\`output: "export"\`), React 19, Tailwind CSS v4
- **Typography:** Self-hosted Geist Variable & Geist Mono Variable
- **Content Pipeline:** Zod-validated Markdown compiled with unified, remark-gfm, and dual-theme Shiki
- **Interactive Demos:** Browser-local Rust/WASM visualizers for SHA-3 and Raft Consensus, plus \`@dnd-block-tree/react\`
- **Hosting:** Cloudflare Pages with Pages Functions for Turnstile-verified contact (\`/api/contact\`) and Agent Ready Markdown negotiation
- **Privacy:** Zero analytics scripts, zero tracking cookies, zero third-party fonts
- **License:** MIT (code), CC BY-NC-SA 4.0 (writing)
`;

    emitPage("now.md", {
        title: `Now · ${SITE.name}`,
        description: now.description,
        url: `${siteUrl}/now`,
        updated: now.updatedAt,
        body: `# Now\n\nUpdated: ${now.updatedAt}\n\n${now.rawMarkdown.trim()}`,
    });

    emitPage("uses.md", {
        title: `Uses · ${SITE.name}`,
        description:
            "Hardware, operating systems, editors, languages, and infrastructure Matt Miller uses daily.",
        url: `${siteUrl}/uses`,
        updated: updatedDate,
        body: usesBody,
    });

    emitPage("colophon.md", {
        title: `Colophon · ${SITE.name}`,
        description: "How sandybridge.io is designed, built, and hosted.",
        url: `${siteUrl}/colophon`,
        updated: updatedDate,
        body: colophonBody,
    });

    emitPage("contact.md", {
        title: `Contact · ${SITE.name}`,
        description: "Direct email and correspondence options for Matt Miller (@thesandybridge).",
        url: `${siteUrl}/contact`,
        updated: updatedDate,
        body: `# Contact

- **Direct Email:** \`${SITE.email}\`
- **Web Form:** ${siteUrl}/contact (\`POST ${siteUrl}/api/contact\`)
- **Studio Correspondence:** ${SITE.studio.url}/contact
- **GitHub:** https://github.com/${SITE.handle}
`,
    });

    // 6. /llms.txt (curated directory)
    const llmsTxt = `# ${SITE.name}

> ${SITE.description}

## Identity & Ecosystem

- Author: ${SITE.author} (@${SITE.handle}), ${SITE.location}
- Direct Email: ${SITE.email}
- Studio Hub: [${SITE.studio.name}](${SITE.studio.url})
${SITE.ecosystem.map((p) => `- [${p.name}](${p.url}) (${p.badge}): ${p.summary}`).join("\n")}

## Key Pages

- [Home](${siteUrl}/)
- [Writing](${siteUrl}/blog)
- [Work Archive](${siteUrl}/portfolio)
- [TIL Notes](${siteUrl}/til)
- [Now](${siteUrl}/now)
- [Uses](${siteUrl}/uses)
- [Colophon](${siteUrl}/colophon)
- [Contact](${siteUrl}/contact)

## Feeds & Machine Discovery

- [Full LLM Compendium](${siteUrl}/llms-full.txt)
- [RSS 2.0](${siteUrl}/feed.xml)
- [Atom 1.0](${siteUrl}/atom.xml)
- [Sitemap](${siteUrl}/sitemap.xml)
- [Static Search Index](${siteUrl}/data/search-index.json)
- [API Catalog (RFC 9727)](${siteUrl}/.well-known/api-catalog)
- [Agent Skills Discovery](${siteUrl}/.well-known/agent-skills/index.json)

## Published Essays

${posts.map((p) => `- [${p.title}](${siteUrl}/blog/${p.slug}) (${p.date}): ${p.description}`).join("\n")}
`;
    writeText(path.join(publicDir, "llms.txt"), llmsTxt);

    // 7. /llms-full.txt (complete single-file compendium for AI agents & LLMs)
    const llmsFull = `# ${SITE.name} — Complete Markdown Compendium

> ${SITE.description}

Canonical URL: ${siteUrl}
Generated: ${updatedDate}
Content-Signal: search=yes, ai-input=yes, ai-train=no
Studio Companion: ${SITE.studio.url}/llms-full.txt

---

## Identity & M.F. Miller Supply Co. Ecosystem

- **Author:** ${SITE.author} (\`@${SITE.handle}\`), ${SITE.role}
- **Location:** ${SITE.location}
- **Email:** \`${SITE.email}\`

${SITE.ecosystem
    .map(
        (p) => `### ${p.name} (${p.badge})
- Role: ${p.role}
- URL: ${p.url}
- Summary: ${p.summary}`,
    )
    .join("\n\n")}

---

## Current Focus (/now — Updated ${now.updatedAt})

${now.rawMarkdown.trim()}

---

${usesBody.trim()}

---

${colophonBody.trim()}

---

## Work Archive (${portfolio.length} Projects)

${portfolio
    .map(
        (item) => `### ${item.title} (${item.category} · ${item.date})
Canonical: ${siteUrl}/portfolio/${item.slug}${item.github ? `\nSource: ${item.github}` : ""}${item.npm ? `\nnpm: ${item.npm}` : ""}
Tags: ${item.tags.join(", ")}

${item.description}`,
    )
    .join("\n\n")}

---

## Today I Learned (${tils.length} Notes)

${tils
    .map(
        (t) => `### ${t.title} (${t.date})
Canonical: ${siteUrl}/til/${t.slug}
Tags: ${t.tags.join(", ")}

${t.rawMarkdown.trim()}`,
    )
    .join("\n\n---\n\n")}

---

## Published Essays (${posts.length} Posts)

${posts
    .map(
        (p) => `### ${p.title} (${p.date})
Canonical: ${siteUrl}/blog/${p.slug}
Tags: ${p.tags.join(", ")}

${p.rawMarkdown.trim()}`,
    )
    .join("\n\n---\n\n")}
`;
    writeText(path.join(publicDir, "llms-full.txt"), llmsFull);

    // 8. /.well-known/api-catalog (RFC 9727 application/linkset+json)
    const apiCatalog = {
        linkset: [
            {
                anchor: `${siteUrl}/`,
                "service-desc": [
                    {
                        href: `${siteUrl}/data/search-index.json`,
                        type: "application/json",
                        title: "Static Search Index",
                    },
                ],
                "service-doc": [
                    {
                        href: `${siteUrl}/llms.txt`,
                        type: "text/markdown",
                        title: "LLM Site Directory",
                    },
                    {
                        href: `${siteUrl}/llms-full.txt`,
                        type: "text/markdown",
                        title: "Complete Markdown Compendium",
                    },
                ],
                alternate: [
                    {
                        href: `${siteUrl}/feed.xml`,
                        type: "application/rss+xml",
                        title: "RSS 2.0 Feed",
                    },
                    {
                        href: `${siteUrl}/atom.xml`,
                        type: "application/atom+xml",
                        title: "Atom 1.0 Feed",
                    },
                ],
                related: [
                    {
                        href: `${SITE.studio.url}/.well-known/api-catalog`,
                        type: "application/linkset+json",
                        title: "M.F. Miller Supply Co. API Catalog",
                    },
                ],
            },
        ],
    };
    writeJson(path.join(wellKnownDir, "api-catalog"), apiCatalog);

    // 9. /.well-known/agent-skills/sandybridge-discovery/SKILL.md + index.json (v0.2.0)
    const skillMarkdown = `---
name: sandybridge-discovery
description: Read sandybridge.io essays, TIL logs, work archive, and M.F. Miller Supply Co. ecosystem links via Markdown content negotiation and static JSON manifests.
---

# sandybridge.io — Agent Discovery Skill

## Preferred Access Patterns

1. **Markdown Content Negotiation (\`Accept: text/markdown\`):**
   Request any public route on \`${siteUrl}\` with \`Accept: text/markdown\` to receive frontmatter-annotated Markdown with \`Content-Type: text/markdown; charset=utf-8\` and \`x-markdown-tokens\` metadata.
2. **Direct Markdown Endpoints:**
   Every page is available with a \`.md\` suffix (e.g. \`${siteUrl}/now.md\`, \`${siteUrl}/blog/wasm_beyond_performance.md\`) or under \`/md/\` (e.g. \`${siteUrl}/md/index.md\`).
3. **Whole-Site Context:**
   - Directory: \`${siteUrl}/llms.txt\`
   - Complete compendium: \`${siteUrl}/llms-full.txt\`
4. **Structured Discovery & Ecosystem Companion:**
   - API Catalog (RFC 9727): \`${siteUrl}/.well-known/api-catalog\`
   - Search Index: \`${siteUrl}/data/search-index.json\`
   - M.F. Miller Supply Co. companion: \`${SITE.studio.url}/llms.txt\` and \`${SITE.studio.url}/llms-full.txt\`

## Content Policy

\`Content-Signal: search=yes, ai-input=yes, ai-train=no\`
`;
    const skillPath = path.join(wellKnownDir, "agent-skills", "sandybridge-discovery", "SKILL.md");
    writeText(skillPath, skillMarkdown);
    const skillBytes = fs.readFileSync(skillPath);
    const skillDigest = `sha256:${crypto.createHash("sha256").update(skillBytes).digest("hex")}`;

    const agentSkillsIndex = {
        $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
        version: "0.2.0",
        skills: [
            {
                name: "sandybridge-discovery",
                type: "skill-md",
                description:
                    "Read sandybridge.io essays, TIL logs, work archive, and M.F. Miller Supply Co. ecosystem links via Markdown content negotiation and static JSON manifests.",
                url: `${siteUrl}/.well-known/agent-skills/sandybridge-discovery/SKILL.md`,
                digest: skillDigest,
            },
        ],
    };
    writeJson(path.join(wellKnownDir, "agent-skills", "index.json"), agentSkillsIndex);

    return { markdownPages, wellKnownFiles: 3 };
}
