# NourishHub (`Food-Rescue-Hub`)

[![CI](https://github.com/HHHAAAANNNNN/Food-Rescue-Hub/actions/workflows/ci.yml/badge.svg)](https://github.com/HHHAAAANNNNN/Food-Rescue-Hub/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/demo-Vercel-059669)](https://food-rescue-hub-omega.vercel.app/)

NourishHub is a Vue 3 food-rescue dashboard that connects hyperlocal surplus food donors with neighborhood distribution hubs across Indonesia and ASEAN.

> **Project status**: Frontend portfolio application backed by client-side Pinia state and `localStorage` persistence (no external backend server required).

## Live Demo & Prerequisites

- **Live site (Vercel)**: https://food-rescue-hub-omega.vercel.app/
- **GitHub Pages mirror**: https://hhhaaaannnnn.github.io/Food-Rescue-Hub/
- **Runtime**: Node.js `^20.19.0` or `>=22.12.0` (`package.json` `engines`) and `pnpm` (`pnpm-lock.yaml`).

## Quick Start

```bash
git clone https://github.com/HHHAAAANNNNN/Food-Rescue-Hub.git
cd Food-Rescue-Hub
pnpm install
pnpm dev
```

Open the local Vite URL printed in the terminal (for example `http://localhost:5173/Food-Rescue-Hub/`).

## Features

- **Interactive Food-Waste Insights**: Chart.js horizontal bar visualization comparing annual food waste across 10 ASEAN countries with intersection-triggered bar animation and country breakdown (`src/components/FoodWasteChart.vue`).
- **Live Hub Search & Filtering**: Search neighborhood hubs by name, coordinator, or food type, filter by food item pills, and inspect per-region KPIs and 6-month donation trend lines (`src/views/MainDashboard.vue`, `src/views/RegionDashboard.vue`).
- **Working Donation & Hub Registration Flows**: Two-tab modal (`src/components/RescueActionModal.vue`) backed by `useRescueStore` (`src/stores/rescueStore.js`) updates hero totals, region stats, food tags, and `DonasiTrendChart` in real time with `localStorage` persistence.
- **4-Language i18n**: Runtime switching between English (`en`), Indonesian (`id`), Malay (`ms`), and Thai (`th`) across main and region views (`src/composables/useLanguage.js`).
- **GitHub Pages SPA Routing**: Catch-all 404 route (`src/views/NotFoundView.vue`) paired with `public/404.html` redirect so direct refreshes on `/region/:id` resolve cleanly.

## Architecture

```text
src/
├── assets/          # Global CSS tokens & optimized WebP hero image
├── components/      # NavBar, HeroSection, FoodWasteChart, HowItWorks,
│                    # RegionCard, SDGCard, StatsCard, RescueActionModal,
│                    # charts/DonasiTrendChart
├── composables/     # useLanguage (EN / ID / MS / TH dictionary + persistence)
├── controllers/     # Thin async wrappers for static seed models
├── models/          # Seeded project metadata & regional datasets
├── router/          # Vue Router 4 history routes + scrollBehavior + 404
├── stores/          # Pinia rescueStore (state, filters, validation, storage)
└── views/           # MainDashboard, RegionDashboard, NotFoundView
```

Key design trade-offs are documented in [docs/adr/001-pinia-state-and-localstorage.md](./docs/adr/001-pinia-state-and-localstorage.md).

## Verification & Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Build production bundle into `dist/` |
| `pnpm preview` | Preview built bundle locally |
| `pnpm format:check` | Check Prettier formatting under `src/` |
| `pnpm test:unit` | Run Vitest unit & component tests (`tests/unit/`) |
| `pnpm test:e2e` | Run Playwright smoke test (`tests/e2e/`) |
| `pnpm deploy` | Build and publish `dist/` to `gh-pages` |

CI (`.github/workflows/ci.yml`) runs formatting, unit tests, production build, and Playwright E2E smoke tests on every push and pull request to `main`.

## Tech Stack

- **Vue 3** (`^3.5.48`, `<script setup>` Composition API)
- **Pinia** (`^3.0.4`) & **Vue Router 4** (`^4.6.3`)
- **Chart.js** (`^4.6.4`)
- **Vite** (`^7.3.8`)
- **Vitest** + **@vue/test-utils** + **Playwright**

## License

Released under the [MIT License](./LICENSE).
