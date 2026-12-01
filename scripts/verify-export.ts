import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getAllBlogPosts, getAllPortfolioItems, getAllTilEntries } from "../src/lib/content";

const OUT_DIR = path.join(process.cwd(), "out");

function assertExists(relPath: string): void {
    const full = path.join(OUT_DIR, relPath);
    if (!fs.existsSync(full)) {
        throw new Error(`Missing required export artifact: ${relPath}`);
    }
}

function main() {
    if (!fs.existsSync(OUT_DIR)) {
        throw new Error("out/ directory does not exist. Run `pnpm build` first.");
    }

    const requiredFiles = [
        "index.html",
        "blog.html",
        "portfolio.html",
        "til.html",
        "now.html",
        "uses.html",
        "colophon.html",
        "contact.html",
        "404.html",
        "_headers",
        "_redirects",
        "robots.txt",
        "feed.xml",
        "atom.xml",
        "sitemap.xml",
        "llms.txt",
        "llms-full.txt",
        "og/home.png",
        "data/search-index.json",
        "md/index.md",
        "md/blog.md",
        "md/portfolio.md",
        "md/til.md",
        "md/now.md",
        "md/uses.md",
        "md/colophon.md",
        "md/contact.md",
        ".well-known/api-catalog",
        ".well-known/agent-skills/index.json",
        ".well-known/agent-skills/sandybridge-discovery/SKILL.md",
        "wasm/sha3/sha3_visualizer_bg.wasm",
        "wasm/raft/raft_bg.wasm",
    ];

    for (const file of requiredFiles) {
        assertExists(file);
    }

    const publishedPosts = getAllBlogPosts();
    const allPostsIncludingDrafts = getAllBlogPosts({ includeDrafts: true });
    const draftSlugs = allPostsIncludingDrafts.filter((p) => p.draft).map((p) => p.slug);

    for (const post of publishedPosts) {
        assertExists(path.join("blog", `${post.slug}.html`));
        assertExists(path.join("md", "blog", `${post.slug}.md`));
        assertExists(path.join("og", `blog-${post.slug.replace(/[^a-z0-9_-]/gi, "-")}.png`));
    }

    for (const item of getAllPortfolioItems()) {
        assertExists(path.join("portfolio", `${item.slug}.html`));
        assertExists(path.join("md", "portfolio", `${item.slug}.md`));
        assertExists(path.join("og", `portfolio-${item.slug.replace(/[^a-z0-9_-]/gi, "-")}.png`));
    }

    for (const til of getAllTilEntries()) {
        assertExists(path.join("til", `${til.slug}.html`));
        assertExists(path.join("md", "til", `${til.slug}.md`));
    }

    // Verify frontmatter on Markdown twin and exact SHA-256 digest on agent-skills index
    const homeMd = fs.readFileSync(path.join(OUT_DIR, "md", "index.md"), "utf8");
    if (!homeMd.startsWith("---\ntitle:")) {
        throw new Error("md/index.md is missing YAML frontmatter");
    }

    const skillsIndex = JSON.parse(
        fs.readFileSync(path.join(OUT_DIR, ".well-known", "agent-skills", "index.json"), "utf8"),
    ) as { version?: string; skills?: Array<{ digest?: string }> };
    const skillBytes = fs.readFileSync(
        path.join(OUT_DIR, ".well-known", "agent-skills", "sandybridge-discovery", "SKILL.md"),
    );
    const expectedDigest = `sha256:${crypto.createHash("sha256").update(skillBytes).digest("hex")}`;
    if (skillsIndex.version !== "0.2.0" || skillsIndex.skills?.[0]?.digest !== expectedDigest) {
        throw new Error("agent-skills/index.json version or SKILL.md SHA-256 digest mismatch");
    }

    // Draft isolation check across all generated artifacts
    const searchJson = fs.readFileSync(path.join(OUT_DIR, "data", "search-index.json"), "utf8");
    const feedXml = fs.readFileSync(path.join(OUT_DIR, "feed.xml"), "utf8");
    const sitemapXml = fs.readFileSync(path.join(OUT_DIR, "sitemap.xml"), "utf8");
    const llmsTxt = fs.readFileSync(path.join(OUT_DIR, "llms.txt"), "utf8");
    const llmsFull = fs.readFileSync(path.join(OUT_DIR, "llms-full.txt"), "utf8");

    for (const draftSlug of draftSlugs) {
        if (fs.existsSync(path.join(OUT_DIR, "blog", `${draftSlug}.html`))) {
            throw new Error(`Draft leaked into HTML export: ${draftSlug}`);
        }
        if (fs.existsSync(path.join(OUT_DIR, "md", "blog", `${draftSlug}.md`))) {
            throw new Error(`Draft leaked into Markdown twins: ${draftSlug}`);
        }
        if (
            searchJson.includes(draftSlug) ||
            feedXml.includes(draftSlug) ||
            sitemapXml.includes(draftSlug) ||
            llmsTxt.includes(draftSlug) ||
            llmsFull.includes(draftSlug)
        ) {
            throw new Error(`Draft leaked into generated manifests: ${draftSlug}`);
        }
    }

    console.log(
        `Export check passed: ${publishedPosts.length} essays, ${draftSlugs.length} drafts isolated, SKILL.md SHA-256 verified, all routes & agent discovery artifacts valid.`,
    );
}

main();
