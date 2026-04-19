# ChatGPT Validation Guide

This file is for asking ChatGPT to independently verify the current MVP progress of this repo.

## Product Goal

Build an MVP for a U.S. macro and housing health check report.

Dimensions:

- Inflation
- Labor
- Growth
- Financial Conditions
- Housing

Outputs:

- dimension scores
- overall score
- alerts
- explainability-friendly breakdown

## Current Technical Direction

- Next.js + TypeScript single-project architecture
- No standalone Express / FastAPI backend
- Server-side pipeline is implemented inside the Next.js app
- Primary route: `/api/report`
- Minimal preview page: `/report`

## Key Files To Review

- [app/api/report/route.ts](./app/api/report/route.ts)
- [app/report/page.tsx](./app/report/page.tsx)
- [lib/report/generate-report.ts](./lib/report/generate-report.ts)
- [lib/report/diagnostics.ts](./lib/report/diagnostics.ts)
- [lib/report/errors.ts](./lib/report/errors.ts)
- [lib/data/fetch-macro-series.ts](./lib/data/fetch-macro-series.ts)
- [lib/metrics/derived-metrics.ts](./lib/metrics/derived-metrics.ts)
- [lib/scoring/engine.ts](./lib/scoring/engine.ts)
- [lib/config/scoring-rules.json](./lib/config/scoring-rules.json)
- [types/report.ts](./types/report.ts)
- [types/scoring.ts](./types/scoring.ts)

## What Should Already Work

1. `GET /api/report`
   Returns a live report payload using public data.
2. `GET /api/report?mode=sample`
   Returns a sample report payload.
3. `/report`
   Shows a minimal report preview page.
4. `/report?mode=sample`
   Shows the sample preview page.
5. TypeScript and build should pass:
   - `npm run typecheck`
   - `npm run build`

## Validation Questions For ChatGPT

Ask ChatGPT to review the codebase against the following:

1. Is the architecture now correctly aligned with a Next.js + TypeScript monolith?
2. Is the scoring logic still preserved from the existing MVP rules, rather than being silently changed?
3. Does the code implement the minimal required pipeline:
   `raw data fetch -> derived metrics -> scoring -> JSON report output`?
4. Are the responsibilities separated reasonably across:
   - `lib/data`
   - `lib/metrics`
   - `lib/scoring`
   - `app/api/report/route.ts`
5. Is the API response schema sufficiently explicit for MVP use?
6. Is the error handling structured enough for debugging and product iteration?
7. Does the report preview page reuse the same server-side pipeline instead of duplicating product logic?
8. What are the main missing items before this is a stronger MVP?
9. Are there any obvious bugs, hidden assumptions, or data freshness risks?
10. If doing a code review, what are the top findings ordered by severity?

## Suggested Prompt For ChatGPT

```text
Please review this Next.js + TypeScript MVP codebase as a product/backend architecture reviewer.

Context:
- This project should be a Next.js monolith, not a standalone backend service.
- It should generate a U.S. macro and housing health report.
- The scoring rules are intentionally rule-based and should stay explainable.
- Current required flow is:
  raw data fetch -> derived metrics -> scoring -> JSON report output

Please inspect the following files first:
- app/api/report/route.ts
- app/report/page.tsx
- lib/report/generate-report.ts
- lib/report/diagnostics.ts
- lib/report/errors.ts
- lib/data/fetch-macro-series.ts
- lib/metrics/derived-metrics.ts
- lib/scoring/engine.ts
- lib/config/scoring-rules.json
- types/report.ts
- types/scoring.ts

Please answer in this order:
1. Architecture validation
2. What already works
3. Biggest risks or gaps
4. Code review findings ordered by severity
5. Recommended next steps
```

## Expected Honest Limitations

These are still expected gaps and are not necessarily bugs:

- No database
- No auth
- No scheduler
- No notifications
- No persisted historical snapshots yet
- Direct BEA / FHFA / BLS fetch logic is scaffolded but MVP remains FRED-first
