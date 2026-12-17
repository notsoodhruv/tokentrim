# BUILD_LOG

Assumptions (as the brief asks me to record them here):
- Model prices come from the providers' official pages, checked on 2026-12-16 (see PRICING_SOURCES.md). Mistral caching/batch and Groq Llama caching are modelled as "none" because I could not verify them.
- Routing assumes 60% of requests are easy, cache hit rate is 90%, and the committed discount is a flat 20% (from the brief).
- Most of the code and documents were written with AI assistance (see RETRO.md).

## Day 1 — 2026-12-12
**Hours worked:** 0
**Shipped today:** Nothing. Day off: I had university exams (they ran until 14 December).
**Learned:** Read the assignment and thought about the idea only.
**Stuck on:** No time because of exams.
**Tomorrow:** Exams.

## Day 2 — 2026-12-13
**Hours worked:** 0
**Shipped today:** Nothing. Day off: I had university exams (they ran until 14 December).
**Learned:** Nothing new.
**Stuck on:** No time because of exams.
**Tomorrow:** Last exam day.

## Day 3 — 2026-12-14
**Hours worked:** 0
**Shipped today:** Nothing. Day off: my last exam day.
**Learned:** Nothing new.
**Stuck on:** No time because of exams.
**Tomorrow:** Start building with the 3 days I have left.

## Day 4 — 2026-12-15
**Hours worked:** 8
**Shipped today:** The first version of the project. I wrote the shared types, a model price table, quality tiers by task, the cost engine, the schema that validates the AI's output, the intake prompt, a rate limiter, the intake API route, a single-page UI, a CI file and 11 tests.
**Learned:** Keep all the cost maths in plain code and use the AI only to read the user's text. Every AI answer must pass a schema check before it is used.
**Stuck on:** The prices in my first table were placeholders and still needed checking against the real provider pages. The UI was also only one page with no shareable report.
**Tomorrow:** Check the prices, then build the remaining features.

## Day 5 — 2026-12-16
**Hours worked:** 8
**Shipped today:** Checked prices against the provider pages and replaced my placeholder table (19 models across 6 providers). Rebuilt the cost engine to add the cache-write fee and fix routing. Added the results page, lever chart, shareable report links with a preview image, lead capture with a database and email, and a daily spending cap stored in the database. Tests went from 11 to 26. Ran Lighthouse on a local build (Performance 98 to 99, Accessibility 100).
**Learned:** The model lineup and prices had changed completely from my placeholders. A test caught a mismatch between my docs and my model names.
**Stuck on:** Routing savings were always zero because routing candidates came from a list already filtered by the quality requirement. Fixed and tested. Some pricing pages (Groq, Mistral) were unclear or conflicting, so I chose the conservative option.
**Tomorrow:** Write the documents and deploy.

## Day 6 — 2026-12-17
**Hours worked:** 8
**Shipped today:** Wrote the documents (architecture, GTM, unit economics, metrics, landing copy, tests, prompts). Put the project on GitHub, got CI green, and deployed the app to Vercel. Added DEVLOG.md because the submission form lists it. Did 3 customer conversations and wrote them up. Wrote BUILD_LOG.md and RETRO.md.
**Learned:** Uploading folders by dragging them into GitHub flattens the folder structure. All 3 people I spoke with are subscription users, not API payers, so my research does not yet prove demand from my target user.
**Stuck on:** The GitHub upload flattened my folders, so I re-pushed the project from a Codespace. Vercel could not find my repository through GitHub, so I deployed by uploading the folder instead.
**Tomorrow:** Submit. The next step would be to talk to developers who really pay for APIs.
