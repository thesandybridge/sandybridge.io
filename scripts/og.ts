import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import type { BlogPostMeta, PortfolioItemMeta } from "../src/lib/content";
import { SITE } from "../src/lib/site";

interface OgCardSpec {
    filename: string;
    kicker: string;
    eyebrow?: string;
    title: string;
    subtitle: string;
    accentColor: string;
    footerRight: string;
}

export function safeOgSlug(slug: string): string {
    return slug.replace(/[^a-z0-9_-]/gi, "-");
}

function escapeSvg(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function wrapText(text: string, maxCharsPerLine: number, maxLines: number): string[] {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let current = "";

    for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxCharsPerLine) {
            current = candidate;
        } else {
            if (current) {
                lines.push(current);
                if (lines.length === maxLines) {
                    const last = lines[maxLines - 1] ?? "";
                    lines[maxLines - 1] = `${last.replace(/[.,;:—–-]+$/, "")}…`;
                    return lines;
                }
            }
            current = word;
        }
    }

    if (current && lines.length < maxLines) {
        lines.push(current);
    }
    return lines;
}

function renderCardSvg(spec: OgCardSpec): string {
    const titleLength = spec.title.length;
    const titleFontSize = titleLength > 42 ? 46 : titleLength > 26 ? 54 : 64;
    const titleMaxChars = titleLength > 42 ? 32 : titleLength > 26 ? 27 : 22;
    const titleLineHeight = Math.round(titleFontSize * 1.14);
    const titleLines = wrapText(spec.title, titleMaxChars, 3);
    const subtitleLines = wrapText(spec.subtitle, 58, 3);

    const titleStartY = spec.eyebrow ? 248 : 230;
    const subtitleStartY = titleStartY + titleLines.length * titleLineHeight + 24;

    const titleTspans = titleLines
        .map(
            (line, idx) => `<tspan x="84" dy="${idx === 0 ? 0 : titleLineHeight}">${escapeSvg(line)}</tspan>`,
        )
        .join("");

    const subtitleTspans = subtitleLines
        .map((line, idx) => `<tspan x="84" dy="${idx === 0 ? 0 : 34}">${escapeSvg(line)}</tspan>`)
        .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
        <radialGradient id="amber-glow" cx="24%" cy="0%" r="70%">
            <stop offset="0%" stop-color="#E0A239" stop-opacity="0.26" />
            <stop offset="100%" stop-color="#0A0908" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="pine-glow" cx="84%" cy="6%" r="58%">
            <stop offset="0%" stop-color="#1B4330" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#0A0908" stop-opacity="0" />
        </radialGradient>
        <pattern id="die-grid" width="36" height="36" patternUnits="userSpaceOnUse">
            <path d="M 36 0 L 0 0 0 36" fill="none" stroke="#EEE9DE" stroke-width="0.7" stroke-opacity="0.04" />
        </pattern>
    </defs>

    <!-- Deep Basalt canvas + architectural die grid + ambient amber/pine glow -->
    <rect width="1200" height="630" fill="#0A0908" />
    <rect width="1200" height="630" fill="url(#die-grid)" />
    <rect width="1200" height="630" fill="url(#amber-glow)" />
    <rect width="1200" height="630" fill="url(#pine-glow)" />

    <!-- Matte anodized outer frame -->
    <rect x="40" y="40" width="1120" height="550" rx="14" fill="#11100E" fill-opacity="0.92" stroke="#EEE9DE" stroke-opacity="0.11" stroke-width="1.2" />
    <line x1="60" y1="41" x2="1140" y2="41" stroke="#EEE9DE" stroke-opacity="0.16" stroke-width="1" />

    <!-- Ring-bus geometric mark -->
    <g transform="translate(84, 78)">
        <rect width="36" height="36" rx="6" fill="#181613" stroke="${spec.accentColor}" stroke-width="1.6" stroke-opacity="0.8" />
        <rect x="7" y="7" width="22" height="22" rx="3" fill="none" stroke="${spec.accentColor}" stroke-width="1.3" stroke-opacity="0.5" />
        <path d="M12 14H24M12 22H24M15.5 14V22M20.5 14V22" stroke="${spec.accentColor}" stroke-width="1.8" stroke-linecap="square" />
        <circle cx="7" cy="7" r="1.7" fill="${spec.accentColor}" />
        <circle cx="29" cy="7" r="1.7" fill="${spec.accentColor}" />
        <circle cx="7" cy="29" r="1.7" fill="${spec.accentColor}" />
        <circle cx="29" cy="29" r="1.7" fill="${spec.accentColor}" />
    </g>

    <text x="136" y="102" font-family="Menlo, Monaco, monospace" font-size="19" font-weight="600" letter-spacing="-0.3" fill="#EEE9DE">
        sandybridge.io
    </text>

    <text x="1116" y="101" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="14" font-weight="500" letter-spacing="1.6" fill="${spec.accentColor}">
        ${escapeSvg(spec.kicker.toUpperCase())}
    </text>

    <line x1="84" y1="142" x2="1116" y2="142" stroke="#EEE9DE" stroke-opacity="0.09" stroke-width="1" />

    ${
        spec.eyebrow
            ? `<text x="84" y="196" font-family="Menlo, Monaco, monospace" font-size="15" font-weight="500" letter-spacing="1.5" fill="#74A988">${escapeSvg(spec.eyebrow.toUpperCase())}</text>`
            : ""
    }

    <text x="84" y="${titleStartY}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="${titleFontSize}" font-weight="600" letter-spacing="-1.4" fill="#EEE9DE">
        ${titleTspans}
    </text>

    <text x="84" y="${subtitleStartY}" font-family="'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="23" font-weight="400" fill="#A7A296">
        ${subtitleTspans}
    </text>

    <!-- Bottom metadata rail -->
    <line x1="84" y1="522" x2="1116" y2="522" stroke="#EEE9DE" stroke-opacity="0.09" stroke-width="1" />
    <text x="84" y="556" font-family="Menlo, Monaco, monospace" font-size="14" fill="#787368">
        MATT MILLER · @THESANDYBRIDGE · M.F. MILLER SUPPLY CO.
    </text>
    <text x="1116" y="556" text-anchor="end" font-family="Menlo, Monaco, monospace" font-size="14" fill="${spec.accentColor}">
        ${escapeSvg(spec.footerRight)}
    </text>
</svg>`;
}

export async function generateOgCards(
    posts: BlogPostMeta[],
    portfolio: PortfolioItemMeta[],
    publicDir: string,
): Promise<number> {
    const ogDir = path.join(publicDir, "og");
    fs.rmSync(ogDir, { recursive: true, force: true });
    fs.mkdirSync(ogDir, { recursive: true });

    const specs: OgCardSpec[] = [
        {
            filename: "home.png",
            kicker: "Personal Alter-Ego · Est. 2011",
            eyebrow: "Founder · M.F. Miller Supply Co.",
            title: "Matt Miller",
            subtitle: SITE.description,
            accentColor: "#E0A239",
            footerRight: "sandybridge.io",
        },
        ...posts.map((post) => ({
            filename: `blog-${safeOgSlug(post.slug)}.png`,
            kicker: "Writing · Essay",
            eyebrow: `${post.date} · ${post.readingMinutes} min read`,
            title: post.title,
            subtitle: post.description || SITE.description,
            accentColor: "#E0A239",
            footerRight: `/blog/${post.slug}`,
        })),
        ...portfolio.map((item) => ({
            filename: `portfolio-${safeOgSlug(item.slug)}.png`,
            kicker: `Work Archive · ${item.category}`,
            eyebrow: item.hasDemo ? "Interactive Browser Demo" : item.date.slice(0, 4),
            title: item.title,
            subtitle: item.description || SITE.description,
            accentColor: item.hasDemo ? "#74A988" : "#E0A239",
            footerRight: `/portfolio/${item.slug}`,
        })),
    ];

    await Promise.all(
        specs.map(async (spec) => {
            const svg = renderCardSvg(spec);
            await sharp(Buffer.from(svg))
                .png({ compressionLevel: 9 })
                .toFile(path.join(ogDir, spec.filename));
        }),
    );

    return specs.length;
}
