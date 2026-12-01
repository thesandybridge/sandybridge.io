---
title: "sandybridge.io"
date: 2026-12-01
description: "My personal alter-ego, engineering notebook, and project archive — rebuilt as a static-first sibling to M.F. Miller Supply Co. on Cloudflare Pages."
tags: ["nextjs", "typescript", "tailwindcss", "cloudflare", "wasm"]
image: "sandybridge-io.png"
github: "https://github.com/thesandybridge/sandybridge.io"
url: "https://sandybridge.io"
category: "web"
---

# sandybridge.io

My personal site, engineering notebook, and open project archive — serving as the personal alter-ego counterpart to [M.F. Miller Supply Co.](https://mfmillersupplyco.com).

## Evolution

- **v1 (2024–2025):** [Go + HTMX](https://github.com/thesandybridge/sandybridge.io-go), self-hosted on Proxmox.
- **v2 (2026):** TanStack Start + React Three Fiber + Bun + Redis on Railway.
- **v3 (Late 2026):** Static Next.js 16 export on Cloudflare Pages — adopting the calm typography, machined hairline surfaces, zero-tracker restraint, and Agent Ready Markdown discovery of M.F. Miller Supply Co., while keeping sandybridge's own Silicon Amber personality and live Rust/WASM demos.

## Stack

- **Next.js 16** (`output: "export"`) + **React 19** + **Tailwind CSS v4**
- **Self-hosted Geist & Geist Mono** variable fonts (zero third-party requests)
- **Zod + unified + Shiki** deterministic Markdown publishing pipeline
- **Cloudflare Pages + Pages Functions** for Turnstile-verified contact and `Accept: text/markdown` negotiation
- **Browser-local Rust/WASM demos** for [SHA-3](/portfolio/sha3-visualizer) and [Raft Consensus](/portfolio/raft-consensus)
