# Cloudflare Pages Deployment & Cutover Guide

`sandybridge.io` deploys as a static export (`out/`) on **Cloudflare Pages** alongside `mf-miller-supply-co`, `homeberry`, and `dispersion`.

## Build Settings (Cloudflare Pages)

| Setting | Value |
| :--- | :--- |
| **Project name** | `sandybridge-io` |
| **Production branch** | `main` |
| **Build command** | `pnpm build && pnpm deploy:check` |
| **Build output directory** | `out` |
| **Node version** | `20` or `22` (`NODE_VERSION=22`) |

## Environment Variables & Bindings

### Build-time
- `NEXT_PUBLIC_SITE_URL=https://sandybridge.io`
- `NEXT_PUBLIC_TURNSTILE_SITEKEY=<turnstile-sitekey>` (optional; add a Turnstile widget covering `sandybridge.io`, `www.sandybridge.io`, and `sandybridge-io.pages.dev`)

### Runtime (Cloudflare Pages Functions)
- `TURNSTILE_SECRET` (secret) & `TURNSTILE_HOSTNAMES=sandybridge.io,www.sandybridge.io,sandybridge-io.pages.dev`
- **Recommended delivery option A (shared with M.F. Miller Supply Co.):**
  - Bind existing D1 database `mf-miller-supply-contact` as `CONTACT_DB`
  - Bind existing Worker `mf-miller-contact-mailer` as Service Binding `CONTACT_MAILER`
- **Alternative delivery option B (Resend HTTP):**
  - Set `RESEND_API_KEY`, `RESEND_FROM=sandybridge.io <noreply@updates.sandybridge.io>`, `RESEND_TO=matt@sandybridge.io`

## Safe Cutover from Railway (Zero Email / Subdomain Impact)

All ProtonMail (`MX`, SPF, DKIM, DMARC), Resend (`updates.sandybridge.io`), homelab (`sentinel`, `seabridge`, `guest`, `hearth`, `mc`), and GitHub Pages (`scripts`, `wpdev`, `wpe-cli`) DNS records remain completely untouched.

1. Merge `feat/ecosystem-overhaul` into `main` (or deploy directly via `npx wrangler pages deploy out --project-name sandybridge-io --branch main`).
2. Attach custom domains `sandybridge.io` and `www.sandybridge.io` to the `sandybridge-io` Cloudflare Pages project.
3. Cloudflare updates only the apex `sandybridge.io` and `www.sandybridge.io` CNAME records from `*.up.railway.app` to `sandybridge-io.pages.dev`.
4. Verify `https://sandybridge.io`, `/blog`, `/portfolio/sha3-visualizer`, `/feed.xml`, `/llms.txt`, and `Accept: text/markdown`.
5. Once live and verified, decommission the Railway `sandybridge.io` project (`sandybridge.io` + `Redis`) and optionally prune the stale `_railway-verify.sandybridge.io` / `_railway-verify.www.sandybridge.io` TXT records.
