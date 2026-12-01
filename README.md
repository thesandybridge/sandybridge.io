# sandybridge.io

Personal alter-ego, engineering notebook, and open project archive of **Matt Miller** (`@thesandybridge`) — Founder of [M.F. Miller Supply Co.](https://mfmillersupplyco.com).

Built as a calm, static-first sibling to `mfmillersupplyco.com` with Next.js 16 (`output: "export"`), Tailwind CSS v4, self-hosted Geist fonts, dual-theme Shiki highlighting, browser-local Rust/WASM demos, Agent Ready Markdown discovery, and zero analytics or tracking cookies — deployed on **Cloudflare Pages**.

## Highlights

- **Ecosystem Connected:** Links cleanly into [M.F. Miller Supply Co.](https://mfmillersupplyco.com), [Homeberry](https://homeberry.app), [Dispersion](https://dispersion.mfmillersupplyco.com), and [Sentinel](https://github.com/thesandybridge/sentinel) without duplicating commercial product pages.
- **Sibling Design System:** Shares the machined hairline surfaces, dark-first workshop discipline, and warm archival paper light mode of M.F. Miller Supply Co., accented with `sandybridge.io`'s Silicon Amber (`#e0a239`).
- **Interactive Demos Preserved:** Browser-local Rust/WebAssembly visualizers for [SHA-3 (Keccak-f[1600])](/portfolio/sha3-visualizer) and [Raft Consensus](/portfolio/raft-consensus), plus [@dnd-block-tree](/portfolio/dnd-block-tree).
- **Agent Ready Publishing:** Deterministic static build generates `/data/search-index.json`, `/feed.xml`, `/atom.xml`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/.well-known/api-catalog`, `/.well-known/agent-skills/index.json`, and `/md/**/*.md` twins served via Cloudflare Pages `Accept: text/markdown` negotiation.
- **Zero-Server Contact:** Cloudflare Pages Function (`functions/api/contact.ts`) with Turnstile verification, honeypot, and delivery via the shared `CONTACT_MAILER` service binding / D1 or Resend HTTP fallback.

## Local Development

```bash
pnpm install
pnpm dev
```

Open [http://127.0.0.1:3001](http://127.0.0.1:3001).

## Verification Gate

```bash
pnpm verify
```

Runs Oxfmt check, Oxlint, strict TypeScript check, Vitest content tests, static artifact build + Next.js static export (`out/`), and export/draft-isolation verification.

## Deployment

See [docs/deployment/cloudflare-pages.md](./docs/deployment/cloudflare-pages.md) for Cloudflare Pages setup, Turnstile/contact bindings, and DNS cutover from Railway.

## License

- **Code:** [MIT License](./LICENSE)
- **Written Content:** [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)
