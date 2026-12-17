# BUILD_LOG

## Assumptions
- Model prices were taken from the providers' official pricing pages on 2026-12-16 (details and caveats in PRICING_SOURCES.md). Mistral caching/batch and Groq Llama caching are modelled as "none" because I could not verify them.
- Routing assumes 60% of requests are easy; cache hit rate is assumed at 90%; committed discount is a flat 20% (from the brief).
- Most of the code and documents were written with AI assistance (Claude); see RETRO.md for how.

## Earlier work before 2026-12-15 
**Hours worked:** [7]
**Shipped today:** The first version of the project: shared types, a model price table, quality tiers, the cost engine, the intake JSON schema, the intake prompt, a rate limiter, the intake API route, a single-page UI, a CI file and 11 tests.
**Learned:** How to separate deterministic cost maths from the LLM, and to validate all LLM output with a schema.
**Stuck on:** The model prices in this first version were placeholders and needed checking against real provider pages.
**Tomorrow:** Verify prices and finish the remaining features.

## Day 2 — 2026-12-16
**Hours worked:** [6]
**Shipped today:** Checked prices against the provider pages and replaced the placeholder table (19 models across 6 providers). Rebuilt the cost engine to add the cache-write fee and fix routing. Added the results page, lever chart, shareable report links with a preview image, lead capture with a database and email, and a daily spending cap stored in the database. Tests went from 11 to 26. Ran Lighthouse on a local build (Performance 98–99, Accessibility 100).
**Learned:** The model lineup and prices had changed completely from my placeholders. A test caught a mismatch between my docs and my model names.
**Stuck on:** Routing savings were always zero. The cause was that routing candidates came from a list already filtered by the quality requirement, so a small model that is fine for easy traffic was never considered. Fixed and tested. Also some pricing pages (Groq, Mistral) were unclear or conflicting, so I chose the conservative option.
**Tomorrow:** Write the documents and deploy.

## Day 3 — 2026-12-17
**Hours worked:** [7]
**Shipped today:** Wrote the documents (architecture, GTM, unit economics, metrics, landing copy, tests, prompts). Put the project on GitHub, got CI green, and deployed the app to Vercel. Added DEVLOG.md because the submission form lists it. Did 3 customer conversations and wrote them up in CUSTOMER_CONVERSATIONS.md.
**Learned:** Uploading folders by dragging them into GitHub flattens the folder structure. All 3 people I spoke with are subscription users, not API payers, so my research does not yet prove demand from my target user.
**Stuck on:** The GitHub upload flattened my folders, so I re-pushed the project from a Codespace. Vercel could not find my repository through GitHub, so I deployed by uploading the folder instead.
**Tomorrow:** Submit. Next step would be talking to developers who actually pay for APIs.
