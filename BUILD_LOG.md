# BUILD_LOG

> **This file must be written by you, from what actually happened.** The reviewers compare it with your git history, and "honest entries score higher than padded ones". I have not filled in hours, dates or stories, because I can't know them. Replace every `TODO`. If you took a day off, write `Hours worked: 0` and one line why.
>
> Assumption to record (the brief asks you to write assumptions here): the verified model lineup and prices in `PRICING_SOURCES.md` were collected on 2026-12-16 with a few items marked 3rd-party or "copy"; Mistral caching/batch and Groq Llama caching were modelled as "none" because they could not be verified.

## Day 1 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO (e.g. the first version of the cost engine, models table, intake schema and 11 tests, if that is when you built them)
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 2 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 3 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 4 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 5 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

## Day 6 — TODO YYYY-MM-DD
**Hours worked:** TODO
**Shipped today:** TODO
**Learned:** TODO
**Stuck on:** TODO
**Tomorrow:** TODO

<!-- Facts from the final build you can draw on if they match your own experience:
- Original placeholder prices were from training data and were all replaced after checking provider pages; the lineup had changed completely (e.g. GPT-6.x, Claude 5.x, Gemini 3.x/4).
- A found-and-fixed engine bug: routing could never pick a small model under "good enough" because candidates were drawn from the already-filtered eligible list.
- A found-and-fixed gap: the engine ignored Anthropic's cache-write premium, overstating caching savings.
- Spend cap moved from in-memory (resets on serverless cold start) to an atomic Postgres function.
- A test caught a docs/code naming mismatch (Llama model name missing from PRICING_SOURCES.md).
-->
