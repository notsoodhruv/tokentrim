# Pricing sources

Every price in `src/engine/models.ts`, with its official URL and the date it was checked. USD per 1M tokens, standard (synchronous) tier.
A test (`tests/data.test.ts`) fails if a model in the engine is missing from this file.

> **Re-verify before you submit.** Provider prices and lineups change often (several pages below announced scheduled changes). Open each URL, compare, and update `models.ts` + this file + the "checked" date.
> Status column: **page** = read directly from the official page; **page (copy)** = the official page was read through a cached copy whose retrieval date is shown; **3rd-party** = the official page was not machine-readable, so figures were cross-checked against independent trackers and MUST be eyeballed on the official page.

## Anthropic
Official page: <https://platform.claude.com/docs/en/about-claude/pricing> (batch = 50% off input and output)
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-16 — page
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-16 — page
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-16 — page
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts ≤100k; >100k is $0.50/$2.50, not modelled) — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-16 — page
- Prompt caching (5-minute TTL): write / read per 1M tokens — Fable 5.2 $10 / $0.20; Opus 5.5 $5 / $0.20; Sonnet 5.5 $2.50 / $0.10; Haiku 5.5 $0.125 / $0.01 — <https://platform.claude.com/docs/en/about-claude/pricing> — checked 2026-12-16
- Not included: older generations (Opus 4.x/5, Sonnet 4.x/5, Haiku 4.5, Mythos 5.x). Mythos 5.2 shares Fable 5.2's price.

## OpenAI
Official page: <https://developers.openai.com/api/docs/pricing> (Batch/Flex table = exactly half of standard)
- GPT-6.3 Astra (flagship): input $8 / cached input $0.40 / output $40 — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-16 — page
- GPT-6.2 Sol (mid): input $2 / cached $0.10 / output $10 — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-16 — page
- GPT-6.1 Terra (mid): input $1 / cached $0.05 / output $5 — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-16 — page
- GPT-6 Luna (small): input $0.10 / cached $0.01 / output $0.50 — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-16 — page
- Prompt caching: automatic, no write fee; cached input prices as listed above — <https://developers.openai.com/api/docs/pricing> — checked 2026-12-16
- Note: prices apply to prompts up to 272k input tokens; long-context rates are not modelled.

## Google (Gemini)
Official page: <https://ai.google.dev/gemini-api/docs/pricing> (batch = 50% of standard)
- Gemini 4 Argon (flagship): input $4 / output $20 / cache read $0.20 — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-16 — page (copy retrieved 2026-10-27). The page lists $2/$10 rising to **$4/$20 on 2026-12-01**; the post-increase price is used because today is after that date.
- Gemini 3.8 Flash (mid): input $0.75 / output $3.75 / cache read $0.075 — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-16 — page (copy retrieved 2026-10-27). **Scheduled to double on 2027-01-01**; update after that date.
- Gemini 3.5 Flash-Lite (small): input $0.30 / output $2.50 / cache read $0.03 — <https://ai.google.dev/gemini-api/docs/pricing> — checked 2026-12-16 — page (copy retrieved 2026-10-27)
- Context caching: implicit caching read price as above; the hourly storage fee on explicit caches is not modelled.
- Judgement: Gemini 3.1 Flash-Lite ($0.25/$1.50) is cheaper but older; the current-generation Flash-Lite is used as "smallest".

## Mistral
Official page: <https://docs.mistral.ai/inference/pricing>
- Mistral Large 4 (flagship): input $0.70 / output $2.10 — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-16 — page (copy retrieved 2026-12-16)
- Mistral Small 4 (mid): input $0.15 / output $0.60 — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-16 — page (copy retrieved 2026-12-16)
- Ministral 3 3B (small): input $0.10 / output $0.10 — <https://docs.mistral.ai/inference/pricing> — checked 2026-12-16 — page (copy retrieved 2026-12-16)
- Judgement: the dated copy of the page lists no "Medium" model, so Small 4 is used as mid-tier. A second, undated copy listed Large 3 ($0.50/$1.50) and Medium 3.5 ($1.50/$7.50) and said cached input is 10% of list; it conflicts with the dated copy, so it was NOT used. Neither copy gave a batch discount, so **batch = none and caching = none for Mistral** (conservative: no invented savings). Verify on the live page.

## DeepSeek
Official page: <https://api-docs.deepseek.com/quick_start/pricing>
- DeepSeek V4 Pro (`deepseek-v4-pro`, flagship): cache-miss input $1.32 / cache-hit $0.044 / output $3.96 (peak-hour rates; off-peak is half) — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-16 — page (copy retrieved 2026-12-15)
- DeepSeek Flash (`deepseek-flash`, small): cache-miss input $0.30 / cache-hit $0.006 / output $1.20 (peak) — <https://api-docs.deepseek.com/quick_start/pricing> — checked 2026-12-15 — page (copy retrieved 2026-12-15)
- DeepSeek offers two API models, so there is **no mid-tier**. Peak rates are used because traffic timing can't be assumed (peak = 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri). No batch API on the page.

## Llama on Groq (open-weight, hosted)
Official page: <https://groq.com/pricing> (the page did not expose prices to our fetcher)
- Llama 3.3 70B (Groq) (flagship of this family): input $0.59 / output $0.79 — <https://groq.com/pricing> — checked 2026-12-16 — **3rd-party** (matched tokenmix.ai 2026-04-29 and eesel.ai 2026-06-08)
- Llama 4 Scout (Groq) (mid): input $0.11 / output $0.34 (Preview) — <https://groq.com/pricing> — checked 2026-12-16 — **3rd-party**
- Llama 3.1 8B Instant (Groq) (small): input $0.05 / output $0.08 — <https://groq.com/pricing> — checked 2026-12-16 — **3rd-party**
- Batch API: 50% off with 24h–7d window (as reported by both trackers). Cached-token discount (50%) was listed only for other models, not these Llamas, so **caching = none**.
- **Action for you:** open <https://groq.com/pricing> and confirm these three rows; one tracker's page said Llama 3.1 8B / 3.3 70B were "contact sales", which may mean the lineup changed.

## Platform-wide assumptions (not provider prices)
- Meterline committed-capacity discount: flat **20%** off list, as specified in the brief.
- Cache hit rate on the repeated prefix: **90%** (assumption; misses pay the write price where one exists).
- Routing: **60%** of requests assumed easy (assumption).
