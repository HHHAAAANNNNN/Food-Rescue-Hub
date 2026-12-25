# ADR-001: Client-Side Pinia Store with `localStorage` Persistence Over Static MVC Mocks

## Status

Accepted (2026-12-25)

## Context

NourishHub originally declared Pinia in `package.json` and `src/main.js` while leaving `stores/counter.js` as an unused scaffold. Views fetched static read-only arrays from `src/models/MockAPI.js` via thin controller wrappers, while CTA buttons ("Sign Up Community") fell back to browser `alert()` dialogs and region views drifted to a separate light theme without i18n.

## Decision

Adopt `useRescueStore` (`src/stores/rescueStore.js`) as the reactive source of truth for regional hubs, food-item filters, KPI totals, and donation logs, seeded from `src/models/Region.js` and `src/models/Project.js` and persisted safely to `window.localStorage` (`nourishhub_rescue_state_v1`).

## Alternatives Considered

1. **Keep read-only `MockAPI.js` promises**: Simple, but leaves donation/registration flows non-functional in a static GitHub Pages demo.
2. **Add an external BaaS/API (Supabase/Firebase)**: Enables multi-user sync, but introduces API keys, cold-start latency, and deployment fragility for a portfolio showcase.

## Consequences

- **Positive**: Visitors can log surplus donations or register hubs and immediately watch hero KPIs, region cards, and `DonasiTrendChart` update and survive page reloads with zero backend setup.
- **Positive**: Store actions and validation are unit-tested synchronously with Vitest (`tests/unit/rescueStore.spec.js`) and verified end-to-end with Playwright (`tests/e2e/smoke.spec.js`).
- **Trade-off**: State is browser-local per visitor until a REST/GraphQL backend replaces `persist()` in `useRescueStore`.
