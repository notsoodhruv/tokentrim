# TokenTrim

TokenTrim is a free web app from Meterline (a fictional company) that shows engineers and founders how much they overspend on LLM APIs. Describe your workload in plain English or fill in a form, and get a line-by-line cost breakdown, the cheaper models that meet your quality bar, the pricing levers you're missing, and a shareable report with its own link and preview image. No login.

**Live demo:** TODO: paste your deployed URL here · **Demo video:** TODO: paste your video link here

## Screenshots
| Calculator | Report | Shared report (mobile) |
|---|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Report](docs/screenshots/02-report.png) | ![Public](docs/screenshots/03-public-mobile.png) |

(Re-take these against your deployed URL before submitting. The OG share card is rendered at `/r/<id>/opengraph-image`.)

## Features (all six MVP items)
1. **Workload input**: 19 models across OpenAI, Anthropic, Google, Mistral, DeepSeek and Llama-on-Groq; multiple lines; task, quality, repeated-prefix and batchable shares; persists across reloads.
2. **Plain-English intake**: LLM → JSON → zod validation → editable review with "inferred" markers; falls back to the manual form on any failure. See `PROMPTS.md`.
3. **Deterministic cost engine**: downgrade → routing → caching → batch → 20% committed, applied in that order with no double counting. See `ARCHITECTURE.md`, `MODEL_TIERS.md`, `PRICING_SOURCES.md`.
4. **Results page**: headline numbers, per-line breakdown, top-3 comparison, lever chart, Meterline CTA over $1,000/mo, honest "you're already efficient" under $50/mo.
5. **Lead capture + abuse protection**: Supabase storage, Resend email, per-IP rate limits, input cap, honeypot, hard daily LLM spend cap.
6. **Shareable URL**: `/r/<id>` with email/company never stored on the report, dynamic OG image, Twitter card tags.

## Quick start
```bash
npm install
cp .env.example .env.local     # all keys are optional locally (see below)
npm run dev                    # http://localhost:3000
npm run lint && npm run typecheck && npm test && npm run build
```
With no keys the app still works: intake returns "unavailable, use the manual form", reports are kept in memory (lost on restart), emails are skipped.

### Environment variables
| Variable | Purpose |
|---|---|
| `ANTHROPIC_API_KEY` | Server-only. Plain-English intake. |
| `INTAKE_DAILY_CAP_USD` | Daily LLM spend cap. Default 3; code clamps to ≤ 5. |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Server-only storage. Run `supabase/schema.sql` once. |
| `RESEND_API_KEY`, `RESEND_FROM` | Transactional email. |
| `NEXT_PUBLIC_SITE_URL` | Base URL for share links and OG tags. |
| `NEXT_PUBLIC_BOOKING_URL`, `NEXT_PUBLIC_REPO_URL` | Optional links. |

### Deploy (Vercel)
1. Create a Supabase project and run `supabase/schema.sql`.
2. Push this repo to GitHub, import it in Vercel, add the variables above.
3. In the Anthropic console set a **workspace spend limit** of $5/day as the provider-side backstop.
4. Verify a sending domain in Resend and set `RESEND_FROM`.

## Decisions (trade-offs)
1. **Next.js (App Router) over a SPA.** Share pages need server-rendered meta tags and a dynamic OG image per report; that is the growth loop, so SSR is the product, not a preference.
2. **Plain `fetch` to Supabase and Resend, no SDKs.** Two REST calls each; avoids dependencies and bundle weight, and keeps secrets server-side. Cost: no typed client.
3. **Engine is pure TypeScript shared by client and server.** Results appear instantly with no round trip, and the server recomputes on save so a visitor can't post fake savings into a shareable page.
4. **Conservative engine, honest output.** Mistral/Llama caching and Mistral batch are modelled as *none* because I couldn't verify them; batch isn't stacked on cached tokens; under $50/mo the report says "you're already efficient". Fewer savings, more trust.
5. **Spend cap lives in Postgres, not memory.** An atomic `reserve_spend` function makes the cap survive serverless cold starts and fails closed if the DB is down. The in-memory per-IP limiter is only a first line of defence.

## Repo map
`src/engine` pure cost logic · `src/lib` guard, DB, email, prompt · `src/app` pages and API routes · `tests` Vitest · `supabase/schema.sql` · docs in the root (see the assignment's file list).

## Limitations
Prices change; see "re-verify" notes in `PRICING_SOURCES.md`. Long-context price tiers, explicit-cache storage fees and off-peak discounts are not modelled. Tiers by task are judgement-backed (see `MODEL_TIERS.md`).
