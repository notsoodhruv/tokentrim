# Architecture

## System diagram
```mermaid
flowchart LR
  V[Visitor browser] -->|1 plain-English text| I[/POST /api/intake/]
  I --> G{rate limit + input cap + daily spend cap}
  G -- blocked --> F[Manual form, clear message]
  G -- ok --> L[(Anthropic Haiku)]
  L -->|raw JSON| P[zod validation]
  P -- invalid --> F
  P -- valid --> R[Editable review: inferred fields marked]
  F --> R
  R -->|2 Calculate| E[Pure TS cost engine]
  V -->|3 POST /api/report| S[Server: validate + recompute]
  S --> DB[(Supabase Postgres: reports)]
  S -->|id| V
  V -->|4 POST /api/lead| LD[/api/lead/]
  LD --> DB2[(leads)]
  LD --> M[Resend email with /r/id link]
  X[Anyone with link] --> PR[/r/id server-rendered/] --> DB
  PR --> OG[/r/id/opengraph-image/]
```

## Data flow: plain English → report
1. Visitor types a description (≤ 1,500 chars). `/api/intake` checks length, per-IP rate (5 / 10 min), then reserves worst-case cost against the **daily cap** (atomic SQL function) *before* calling the model.
2. Haiku returns JSON; `parseIntake` strips code fences and validates against the zod schema (closed enum of model ids, numeric ranges). Any failure → HTTP 4xx/5xx with a message, and the UI shows the manual form (which is always visible).
3. The UI shows every field, editable, with AI-guessed fields highlighted. **No cost is computed until the user presses Calculate.**
4. `Calculate` validates again, computes locally (instant), then POSTs the lines to `/api/report`, where the server **recomputes**, stores `{lines, result, pricedAt}` under an unguessable 64-bit id and returns it.
5. The report shows headline numbers, lever chart and per-line cards. A lead form appears *after* results. Email/company go to `leads` only, never to `reports`.
6. `/r/<id>` renders the same view server-side from the stored snapshot (prices frozen at creation) with OG/Twitter tags; `/r/<id>/opengraph-image` draws the savings number.

## The cost engine (deterministic)
Per line: `downgrade → routing → caching → batch → committed`. Each lever is measured on the mix left by the previous lever, so per-lever savings are marginal and sum exactly to total savings (tested).
- **Downgrade**: among models whose tier for the task meets the requirement, pick the lowest cost *after* caching and batching; move only if it's cheaper on plain list price.
- **Routing**: only if no downgrade happened and quality isn't "must stay frontier". Assumes **60%** of requests are easy and go to the cheapest acceptable small model. This is an assumption, stated in the UI, not a measurement; 60% is deliberately not aggressive.
- **Caching**: repeated prefix priced at each provider's cache-read price with a **90%** hit rate; misses pay the write price (Anthropic) or normal input. Providers without verified caching get no discount.
- **Batch**: discount × the batchable share, on uncached tokens and output only (conservative; stacking is provider-specific).
- **Committed**: flat 20% last, on whatever remains.
Why this order: caching and batch savings on a model you've stopped using aren't real, so structural changes (which model, how many requests) come first, percentage discounts after.

## Why this stack
Next.js 15 + React 19 + TypeScript: server-rendered share pages and `next/og` for dynamic images in one deploy, strict types for the engine. No CSS framework or chart library (plain CSS, HTML bars): Lighthouse mobile measured 98 to 99 performance and 100 accessibility locally. Supabase (Postgres) for relational leads, row-level security on with no policies (browser can read nothing) and an atomic spend function. Resend for a one-call email API. Vitest for fast tests.

## How LLM cost and latency are bounded
- One LLM call per intake, Haiku-class model, `max_tokens` 1,200, 15 s timeout, ≤ 1,500 input chars.
- Worst case per call ≈ $0.0007; we reserve $0.002. Daily cap default $3, hard-clamped to $5 in code, so max ≈ 1,500 calls/day.
- Per-IP limit (5 intake calls / 10 min). Rate limiter is in-memory (per warm instance), so it's a convenience; the **DB cap is the guarantee**.
- **When the cap is hit:** `/api/intake` returns 503 "AI intake is unavailable, use the manual form"; everything else (engine, reports, sharing, leads) keeps working. If the DB is unreachable the cap check fails closed.
- Backstop: provider-side workspace spend limit ($5/day) in the Anthropic console.
- Latency: engine is local and instant; the only network wait is intake (typically ~1 s).

## What I'd change for 10,000 reports/day
- Rate limiting → Redis/Upstash (shared across instances) plus Vercel/Cloudflare WAF and Turnstile on the lead form.
- Stop writing a row per calculation: store reports only when the user shares or saves; keep the rest client-side.
- Cache OG images at the CDN (immutable per id) and pre-render public pages with ISR.
- Move email to a queue with retries; add double opt-in and bounce handling.
- Spend cap → a dedicated counter with alerting; cache intake results by normalised text hash.
- Price data → a versioned table with a weekly verification job, so price changes re-run saved reports (the price-alerts bonus).
- Observability: Sentry + structured logs + funnel events (see `METRICS.md`).
