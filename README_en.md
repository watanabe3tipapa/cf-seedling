# cf-seedling

**The way to use Cloudflare is not something to memorize, but something to grow through a relationship.**

cf-seedling is a personal knowledge base that grows practical guides and experiments about
Cloudflare OS and the Cloudflare platform — how to use them, and how to build your own relationship with them.
Rather than copying official documentation, it focuses on **what actually happened when running things**.

[![License: CC BY 4.0](https://img.shields.io/badge/License-CC%20BY%204.0-lightgrey.svg)](LICENSE)
[![Quarto](https://img.shields.io/badge/Quarto-1.9%2B-F6821F.svg)](https://quarto.org/)
[![Cloudflare CLI](https://img.shields.io/badge/Cloudflare%20CLI-1.0-F38020.svg)](https://developers.cloudflare.com/cf/)
[![Version](https://img.shields.io/badge/version-v0.1.0-blue.svg)](#maintenance-status)

[English](README_en.md) | [日本語](README.md)

> This repository is a personal learning and verification record.
> It is not affiliated with Cloudflare, Inc.

---

## Overview

cf-seedling is a static site built with Quarto (`type: website`), together with the practical
guides and experimental projects that support it. It combines one-topic-per-page Gadgets
(practical guides) with tutorials that walk through Cloudflare OS and cf CLI 1.0 from start to finish.

Current structure:

- **Cloudflare OS tutorials**: from launching on macOS / QNAP, through Gatekeeper integration, to troubleshooting
- **CLI tutorial**: installing cf CLI 1.0, finding commands, building a first Worker, deploying, and wiring up CI and agents
- **config.ts corner**: `cloudflare.config.ts` from the basic shape through bindings, modes, migration, and recipes
- **Cloudflare illustrated guide**: six interactive diagrams covering the platform, request path, Cloudflare OS, cf CLI, lifecycle, and data services
- **Adventure corner**: hands-on exploration records with the cf CLI (traffic splitting, AI model hunting)
- **Works**: small products actually deployed to Cloudflare (minimal cf Worker, KV Counter, D1 Memo, preview experiment, benchmark, DO Counter, R2 Files, Queue Jobs, Cron Ping, Assets Only, AI Chat, Workflow Hello, Carousel Navi)
- **63 Gadgets**: setup, operations, incident response, the Cloudflare platform, cf CLI 1.0, and advanced tricks
- **experiments/**: a minimal cf CLI 1.0 Worker plus a live Workers app
- **scripts/**: content checks for links, frontmatter, image alt text, and more

## Concept (why "Seedling"?)

A seedling is not finished the moment it is planted. It grows as you water it, watch the light,
and sometimes move it to a better spot. Using Cloudflare works the same way: the commands and
configurations you learn change gradually as updates and assumptions shift.

This repository is not a finished textbook. It is a place to publish **a record that is still growing**.
By keeping "what the official docs say", "what actually happened", and "how I decided to work with it"
separate, it can help both my future self and anyone who gets stuck in the same place.

## Features

- **One topic per page** in Gadget format, so you can read only what you need
- **Symptom → cause → fix** organization for troubleshooting, with search-friendly categories
- A shared template (purpose / prerequisites / steps / common failures / verification / next reads) for consistency
- A clear policy of treating **Cloudflare OS and cf CLI 1.0 as separate lineages** that should not be confused
- Real projects under `experiments/` where guide knowledge can be tested
- A practical example actually deployed to Cloudflare (minimal cf Worker, KV Counter, D1 Memo, preview experiment, benchmark, Carousel Navi)
- A script that checks internal links, frontmatter, and image alt text

## Prerequisites

| Tool | Required | Check |
|---|---:|---|
| Quarto | >= 1.9 | `quarto --version` |
| Python | >= 3.9 (for the content checker) | `python3 --version` |
| Git | optional (history / publishing) | `git --version` |
| Node.js | 22 LTS or later (for experiments) | `node --version` |
| cf | 1.0.x (for experiments) | `cf --version` |

On macOS, `brew install quarto python git node` installs the main tools.
Using a Node.js version manager (nvm / mise, etc.) is recommended.

## Getting Started

1. Clone the repository:

```bash
git clone https://github.com/watanabe3tipapa/cf-seedling.git
cd cf-seedling
```

2. Check the content:

```bash
python3 scripts/check-content.py
```

3. Render the site:

```bash
quarto render --clean
```

The output goes to `_site/`. To preview locally:

```bash
quarto preview
```

4. Run the experimental project (optional):

```bash
cd experiments/hello-worker
pnpm install
pnpm dev
```

## Repository Layout

```
cf-seedling/
├── _quarto.yml                  # Site config (navigation, theme, resources)
├── index.qmd                    # LP (hero + full Gadget index)
├── tutorials/                   # Cloudflare OS tutorials (4 + index)
│   ├── index.qmd
│   ├── 02-macos.qmd
│   ├── 03-qnap.qmd
│   ├── 04-gatekeeper.qmd
│   └── 05-troubleshoot.qmd
├── cli/                         # CLI tutorial for cf CLI 1.0 (5 + index)
│   ├── index.qmd
│   ├── 02-install.qmd
│   ├── 03-explore.qmd
│   ├── 04-first-worker.qmd
│   ├── 05-deploy.qmd
│   └── 06-ci-agents.qmd
├── config/                      # cloudflare.config.ts corner (5 + index)
│   ├── index.qmd
│   ├── 02-anatomy.qmd
│   ├── 03-bindings.qmd
│   ├── 04-modes.qmd
│   ├── 05-migration.qmd
│   └── 06-recipes.qmd
├── zukan/                       # Cloudflare illustrated guide (6 diagrams)
│   ├── index.qmd
│   ├── 01-platform.qmd
│   ├── 02-request-sequence.qmd
│   ├── 03-cloudflare-os.qmd
│   ├── 04-cf-deploy.qmd
│   ├── 05-worker-lifecycle.qmd
│   ├── 06-data-services.qmd
│   ├── diagrams/                # Generated interactive HTML
│   └── specs/                   # Diagram specification JSON
├── works/                       # Practical examples deployed to Cloudflare
│   ├── index.qmd
│   ├── hello-worker.qmd
│   ├── kv-counter.qmd
│   ├── d1-memo.qmd
│   ├── previews.qmd
│   └── carousel-navi.qmd
├── guides/                      # Gadgets (63 files, 01–65, 2 gaps)
├── experiments/                 # Experiment and live projects
│   ├── hello-worker/            # Minimal cf CLI 1.0 Worker
│   ├── kv-counter/              # bindings.kv() counter
│   ├── d1-memo/                 # bindings.d1() memo
│   └── carousel-navi/           # Live cf 1.0 + Vite app
├── scripts/                     # Content checks
│   └── check-content.py
├── styles/custom.scss           # Cloudflare orange theme
├── images/                      # favicon / hero
├── .github/workflows/deploy.yml # GitHub Pages deployment
├── README.md                    # Japanese README
├── README_en.md                 # This file
├── DEV-MEMO.md                  # Design, implementation, and verification notes
└── LICENSE
```

The guide numbering has intentional gaps (17 / 18). These numbers belonged to guides excluded
during the consolidation and are not reused.

## Documentation and Reading Order

Reading in this order gives the best overview:

1. [Cloudflare OS tutorial](tutorials/index.qmd) — what Cloudflare OS is
2. [Tutorial 1: Run on macOS](tutorials/02-macos.qmd) — the shortest local path
3. [Tutorial 2: Run on QNAP NAS](tutorials/04-qnap.qmd) — a realistic always-on setup
4. [Tutorial 3: Gatekeeper integration](tutorials/05-gatekeeper.qmd) — connecting external services
5. [Tutorial 4: Troubleshooting](tutorials/06-troubleshoot.qmd) — fixing common blockers

For cf CLI 1.0, start from the separate [CLI tutorial](cli/index.qmd). Its five pages cover
installation, command discovery, a first Worker, deployment, and CI/agent integration.
To go deeper on the configuration file, the [config.ts corner](config/index.qmd) spends five
pages on the basic shape, bindings, modes, migration, and recipes.

To start with the big picture, use the [Cloudflare illustrated guide](zukan/index.qmd).
It contains six interactive diagrams: the platform, the request path, Cloudflare OS,
cf CLI deployment, the Worker lifecycle, and data services.

To see something actually running on Cloudflare, visit [Works](works/index.qmd).
[Carousel Navi](works/carousel-navi.qmd) is a small viewer built with cf 1.0, Vite,
Workers, and the Cache API. The page also documents its migration from Wrangler.

Entry points by goal:

- Get it running today → [Gadget 01: Quickstart](guides/01-quickstart.qmd)
- Make it recoverable → [Gadget 08: Backup and restore](guides/08-backup-restore.qmd)
- Understand Cloudflare as a whole → [Gadget 35: Cloudflare overview](guides/35-cloudflare-overview.qmd)
- See the big picture as diagrams → [Cloudflare illustrated guide](zukan/index.qmd)
- See something actually deployed → [Works: Carousel Navi](works/carousel-navi.qmd)
- Try cf CLI 1.0 end to end → [CLI tutorial](cli/index.qmd)
- Understand `cloudflare.config.ts` → [config.ts corner](config/index.qmd)
- Use cf CLI 1.0 → [Gadget 56: cf CLI 1.0 overview](guides/56-cf-cli-1.0.qmd)
- Go deeper → [Gadget 45: Pro tips catalog](guides/45-pro-tips-catalog.qmd)

## Experiments

`experiments/` holds projects that are independent of the Quarto site.

`experiments/hello-worker/` is a minimal Worker for checking the `cloudflare.config.ts` and
Vite plugin setup of cf CLI 1.0. It is the live [minimal cf Worker](works/hello-worker.qmd) example.

```bash
cd experiments/hello-worker
pnpm install
pnpm dev                  # cf dev
pnpm build                # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy (requires cf auth login)
```

`experiments/kv-counter/` is a counter using Workers KV via `bindings.kv()`.
It is the live [KV Counter](works/kv-counter.qmd) example and shows automatic
namespace provisioning on deploy.

```bash
cd experiments/kv-counter
pnpm install
pnpm dev                  # cf dev
pnpm run check            # cf workers types + tsc
pnpm run build            # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy (requires cf auth login)
```

`experiments/carousel-navi/` is the live [Carousel Navi](works/carousel-navi.qmd) app,
built with cf 1.0 and Vite. It shows `cloudflare.config.ts`, static assets, bindings,
and deployment in one working project.

```bash
cd experiments/carousel-navi
pnpm install
pnpm dev                  # cf dev
pnpm run types            # cf workers types
pnpm run build            # cf build
pnpm exec cf deploy --dry-run
pnpm deploy               # cf deploy (requires cf auth login)
```

**Do not apply `cf migrate` to Cloudflare OS itself.** Cloudflare OS stays on Wrangler and
`pnpm run-local`; cf 1.0 is used only for self-authored Worker experiments.
The reasoning and decision criteria are summarized in [Gadget 56](guides/56-cf-cli-1.0.qmd).

## Development Notes

Design decisions, implementation steps, and build verification records live in
[DEV-MEMO.md](DEV-MEMO.md). When updating the site, the recommended flow is:

1. Edit `guides/`, `tutorials/`, `cli/`, `config/`, `zukan/`, or `works/`
2. Run `python3 scripts/check-content.py`
3. Run `quarto render --clean`
4. Update the sidebar in `_quarto.yml` and the index in `index.qmd` if needed
5. Commit

## License

- Documents (prose): [CC BY 4.0](LICENSE)
- Code (such as `experiments/`): Apache-2.0
- Cloudflare OS itself: follows the license of
  [cloudflare/cloudflare-os](https://github.com/cloudflare/cloudflare-os)

## Maintenance Status

- Version: **v0.1.0 (public preview)**
- Publication: published on GitHub Pages. v0.2.0 focuses on accuracy and public readiness
- Last updated: 2026-12-09
- Cloudflare OS changes quickly, so guide content reflects the time it was written
- Always prefer the official documentation and upstream repositories when checking specifications
