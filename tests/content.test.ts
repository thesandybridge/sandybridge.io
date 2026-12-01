import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAllBlogPosts, getAllPortfolioItems, getAllTilEntries, getNowPage } from "../src/lib/content";

describe("sandybridge.io content integrity", () => {
    it("loads published blog posts and excludes drafts by default", () => {
        const published = getAllBlogPosts();
        const all = getAllBlogPosts({ includeDrafts: true });

        expect(published.length).toBeGreaterThanOrEqual(9);
        expect(published.every((p) => !p.draft)).toBe(true);
        expect(all.some((p) => p.draft && p.slug === "building_a_plane_mid_flight")).toBe(true);
        expect(published.some((p) => p.slug === "building_a_plane_mid_flight")).toBe(false);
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
});
