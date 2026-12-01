# AGENTS.md — sandybridge.io

Personal site, engineering notebook, and project archive of **Matt Miller** (`@thesandybridge`), sibling to **M.F. Miller Supply Co.** (`mfmillersupplyco.com`).

## Architecture Boundaries

- `src/app/` — Next.js 16 App Router static pages (`output: "export"`).
- `src/lib/site.ts` — Canonical identity, ecosystem links, and navigation.
- `src/lib/content.ts` & `src/lib/markdown.ts` — Zod-validated Markdown + Shiki compiler.
- `src/components/` — Sibling UI primitives, `⌘K` Command Palette, Contact form, and preserved WASM/React demos (`src/components/demos/`).
- `content/` — Canonical Markdown essays (`content/*.md`), portfolio archive (`content/portfolio/*.md`), TIL notes (`content/til/*.md`), and `/now` (`content/pages/now.md`).
- `scripts/build-artifacts.ts` & `scripts/verify-export.ts` — Deterministic feeds, search index, Agent Ready Markdown twins, and draft-isolation checks.
- `functions/` — Cloudflare Pages Functions (`_middleware.ts` Markdown negotiation, `api/contact.ts` Turnstile contact handler).

## Invariants

1. **Zero Draft Leakage:** Any document with `draft: true` must never appear in `out/`, `/data/search-index.json`, `/feed.xml`, `/atom.xml`, `/sitemap.xml`, `/llms.txt`, or `/md/`.
2. **Zero Trackers / Zero Bloat:** Do not add third-party analytics, tracking cookies, runtime databases for page reads, or blocking boot animations.
3. **DNS & Email Safety:** `sandybridge.io` hosts ProtonMail MX/DKIM/SPF/DMARC, Resend `updates.sandybridge.io`, and homelab subdomains. Never alter non-website DNS records without explicit human authorization.
4. **Formatting & Verification:** 4-space indentation, double quotes, semicolons (`oxfmt` + `oxlint` + strict TypeScript). Always pass `pnpm verify` before finishing work.
