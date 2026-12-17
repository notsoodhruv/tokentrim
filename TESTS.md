# Tests

Run everything: `npm test` (Vitest, ~1 s). CI also runs `npm run lint`, `npm run typecheck` and `npm run build`.
**26 tests in 4 files.** Run one file: `npx vitest run tests/engine.test.ts`.

## `tests/engine.test.ts`: cost engine (12)
1. computes current cost from list prices (hand-calculated $2,800 case)
2. **lever savings sum exactly to total savings across four providers (no double counting)**
3. **caching is valued on the recommended model, not the replaced one**
4. "must stay frontier" never recommends below tier 1 (chat, agentic, code)
5. no routing savings when everything already moved to the cheapest eligible model
6. routes easy traffic to a small model when no downgrade is left; mix shares sum to 1
7. never recommends routing for "must stay frontier"
8. does not invent savings on an already-cheap setup (verdict marginal)
9. applies a flat 20% committed discount last
10. flags > $1,000/mo for Meterline and < $50 as marginal (boundaries)
11. batch discount applies only to the batchable share and not to providers without a batch API
12. prompt caching includes Anthropic's write premium, is never worse than uncached, and gives no discount where caching isn't verified

## `tests/intake.test.ts`: LLM output + lead validation (7)
1. accepts valid JSON, including markdown-fenced output
2. rejects non-JSON and hallucinated model ids
3. rejects out-of-range values (negative requests, share > 1, empty lines)
4. rejects non-integer counts and invalid enums; defaults missing `inferredFields`
5. prompt lists the model ids the schema accepts
6. lead: accepts valid input and normalises email
7. lead: rejects bad emails, malformed report ids and a filled honeypot

## `tests/guard.test.ts`: abuse protection (3)
1. per-IP rate limit within a window, isolation between IPs, recovery after the window
2. daily cap can never exceed $5 even if misconfigured
3. hard-stops LLM spend once the cap is reached; resets on a new day

## `tests/data.test.ts`: data integrity (4)
1. six providers, each with a flagship
2. every model has an https source, a check date and an entry in `PRICING_SOURCES.md`
3. every model has a tier for every task and an entry in `MODEL_TIERS.md`
4. unique ids and sane prices

## Not covered (honest gaps)
API routes are exercised manually with curl (report, lead, honeypot, rate limit, intake fallback) and the UI with a Playwright script, not yet as automated tests. Adding route-handler tests is the next step.
