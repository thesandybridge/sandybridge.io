import fs from "node:fs";
import path from "node:path";
import { getAllBlogPosts, getAllPortfolioItems, getAllTilEntries, getNowPage } from "../src/lib/content";
import { SITE, SITE_URL } from "../src/lib/site";
import { generateAgentArtifacts } from "./agent-artifacts";
import { generateOgCards } from "./og";

const PUBLIC_DIR = path.join(process.cwd(), "public");

function writeFileEnsureDir(filePath: string, content: string): void {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, content, "utf8");
}

function escapeXml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function toRfc2822(dateStr: string): string {
    const d = new Date(`${dateStr}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? new Date().toUTCString() : d.toUTCString();
}

function toIsoDate(dateStr: string): string {
    const d = new Date(`${dateStr}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

async function main() {
    const posts = getAllBlogPosts();
    const portfolio = getAllPortfolioItems();
    const tils = getAllTilEntries();
    const now = await getNowPage();

    // 1. Static local search index (/data/search-index.json)
    const searchIndex = [
        ...posts.map((post) => ({
            id: `blog:${post.slug}`,
            kind: "blog" as const,
            title: post.title,
            description: post.description,
            href: `/blog/${post.slug}`,
            tags: post.tags,
            date: post.date,
        })),
        ...portfolio.map((item) => ({
            id: `portfolio:${item.slug}`,
            kind: "portfolio" as const,
            title: item.title,
            description: item.description,
            href: `/portfolio/${item.slug}`,
            tags: item.tags,
            date: item.date,
        })),
        ...tils.map((til) => ({
            id: `til:${til.slug}`,
            kind: "til" as const,
            title: til.title,
            description: til.description,
            href: `/til/${til.slug}`,
            tags: til.tags,
            date: til.date,
        })),
    ];

    writeFileEnsureDir(
        path.join(PUBLIC_DIR, "data", "search-index.json"),
        `${JSON.stringify(searchIndex, null, 2)}\n`,
    );

    // 2. RSS 2.0 (/feed.xml)
    const rssItems = posts
        .map(
            (post) => `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(`${SITE_URL}/blog/${post.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${SITE_URL}/blog/${post.slug}`)}</guid>
      <pubDate>${toRfc2822(post.date)}</pubDate>
      <description>${escapeXml(post.description)}</description>
      ${post.tags.map((t) => `<category>${escapeXml(t)}</category>`).join("\n      ")}
    </item>`,
        )
        .join("\n");

    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE.name)} — ${escapeXml(SITE.author)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(SITE.description)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml" />
${rssItems}
  </channel>
</rss>
`;
    writeFileEnsureDir(path.join(PUBLIC_DIR, "feed.xml"), rssXml);

    // 3. Atom 1.0 (/atom.xml)
    const latestDate = posts[0]?.date ?? "2026-12-01";
    const atomEntries = posts
        .map(
            (post) => `  <entry>
    <title>${escapeXml(post.title)}</title>
    <link href="${escapeXml(`${SITE_URL}/blog/${post.slug}`)}" />
    <id>${escapeXml(`${SITE_URL}/blog/${post.slug}`)}</id>
    <updated>${toIsoDate(post.date)}</updated>
    <summary>${escapeXml(post.description)}</summary>
  </entry>`,
        )
        .join("\n");

    const atomXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(SITE.name)} — ${escapeXml(SITE.author)}</title>
  <subtitle>${escapeXml(SITE.description)}</subtitle>
  <link href="${escapeXml(`${SITE_URL}/atom.xml`)}" rel="self" />
  <link href="${escapeXml(SITE_URL)}" />
  <id>${escapeXml(`${SITE_URL}/`)}</id>
  <updated>${toIsoDate(latestDate)}</updated>
  <author>
    <name>${escapeXml(SITE.author)}</name>
    <email>${escapeXml(SITE.email)}</email>
  </author>
${atomEntries}
</feed>
`;
    writeFileEnsureDir(path.join(PUBLIC_DIR, "atom.xml"), atomXml);

    // 4. Sitemap (/sitemap.xml)
    const staticRoutes = ["/", "/blog", "/portfolio", "/til", "/now", "/uses", "/colophon", "/contact"];
    const urls = [
        ...staticRoutes.map((route) => ({ loc: `${SITE_URL}${route}`, lastmod: now.updatedAt })),
        ...posts.map((post) => ({ loc: `${SITE_URL}/blog/${post.slug}`, lastmod: post.date })),
        ...portfolio.map((item) => ({ loc: `${SITE_URL}/portfolio/${item.slug}`, lastmod: item.date })),
        ...tils.map((til) => ({ loc: `${SITE_URL}/til/${til.slug}`, lastmod: til.date })),
    ];

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
    .map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
  </url>`,
    )
    .join("\n")}
</urlset>
`;
    writeFileEnsureDir(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml);

    // 5. Agent Ready discovery artifacts (/md/**, /llms.txt, /llms-full.txt, /.well-known/**)
    const agentSummary = generateAgentArtifacts(
        { posts, portfolio, tils, now },
        PUBLIC_DIR,
        SITE_URL,
        now.updatedAt,
    );

    // 6. Build-time PNG Open Graph social cards (/og/*.png)
    const ogCount = await generateOgCards(posts, portfolio, PUBLIC_DIR);

    console.log(
        `Built static artifacts: ${posts.length} essays, ${portfolio.length} projects, ${tils.length} TILs, ${agentSummary.markdownPages} Markdown twins, ${ogCount} OG PNG cards, ${agentSummary.wellKnownFiles} .well-known files, RSS/Atom, sitemap, llms.txt & llms-full.txt.`,
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
