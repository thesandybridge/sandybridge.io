import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
    getAllBlogPosts,
    getAllPortfolioItems,
    getAllTilEntries,
    getBlogPostBySlug,
    getNowPage,
} from "../src/lib/content";

describe("sandybridge.io content integrity", () => {
    it("loads all 10 published blog posts including The Plane We're Rebuilding and respects draft flag", () => {
        const published = getAllBlogPosts();

        expect(published.length).toBe(10);
        expect(published.every((p) => !p.draft)).toBe(true);
        expect(published.some((p) => p.slug === "building_a_plane_mid_flight")).toBe(true);
    });

    it("has unique slugs across blog, portfolio, and TIL collections", () => {
        const blogSlugs = getAllBlogPosts().map((p) => p.slug);
        const portfolioSlugs = getAllPortfolioItems().map((p) => p.slug);
        const tilSlugs = getAllTilEntries().map((t) => t.slug);

        expect(new Set(blogSlugs).size).toBe(blogSlugs.length);
        expect(new Set(portfolioSlugs).size).toBe(portfolioSlugs.length);
        expect(new Set(tilSlugs).size).toBe(tilSlugs.length);
    });

    it("loads all 8 TIL entries and all 20 portfolio entries", () => {
        expect(getAllTilEntries().length).toBe(8);
        expect(getAllPortfolioItems().length).toBe(20);
    });

    it("preserves required WASM demo assets and portfolio images", () => {
        const publicDir = path.join(process.cwd(), "public");
        expect(fs.existsSync(path.join(publicDir, "wasm/sha3/sha3_visualizer_bg.wasm"))).toBe(true);
        expect(fs.existsSync(path.join(publicDir, "wasm/raft/raft_bg.wasm"))).toBe(true);

        for (const item of getAllPortfolioItems()) {
            if (item.image) {
                expect(
                    fs.existsSync(path.join(publicDir, "assets/portfolio", item.image)),
                    `Missing image ${item.image} for ${item.slug}`,
                ).toBe(true);
            }
        }
    });

    it("renders /now page cleanly", async () => {
        const now = await getNowPage();
        expect(now.title).toBe("Now");
        expect(now.rendered.html).toContain("M.F. Miller Supply Co.");
    });

    it("does not double-escape ampersands inside Shiki code blocks", async () => {
        const post = await getBlogPostBySlug("building_tileforge");
        expect(post).not.toBeNull();
        const codeBlocks = post?.rendered.html.match(/<pre[\s\S]*?<\/pre>/g) ?? [];
        expect(codeBlocks.length).toBeGreaterThan(0);
        for (const block of codeBlocks) {
            expect(block).not.toContain("&#x26;#");
            expect(block).not.toContain("&amp;#");
        }
    });
});
