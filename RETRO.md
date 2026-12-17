# RETRO

> **Drafts to edit, not to submit as-is.** Each answer needs 150 to 400 words in *your* voice about *your* week. Below each question I list real events from building this version (from the final build session) that you can use if they match what you experienced, and what is missing. Delete my hints when done. Question 4 in particular must honestly disclose how much of this code was produced with AI assistance.

## 1. The hardest bug you hit, and how you found it
TODO (150 to 400 words). Real candidate from this build: **the routing lever never fired.** Tests expected routing savings for a "good enough" chat workload, but `routing` was always 0. Suspected the 60% split and the cost comparison; the actual cause was that routing candidates were taken from the list already filtered to the user's quality bar, so a tier-3 small model (allowed for *easy* traffic) was never in it. Fix: draw routing candidates from all models with size "small" and tier ≤ 3, excluding "must stay frontier". A test now proves it. Add what *you* suspected/tried.

## 2. A decision you reversed during the week, and what changed your mind
TODO. Real candidate: **spend cap in memory → Postgres.** The first version kept the daily cap in a module variable, which resets on every serverless cold start, so the "hard cap" wasn't hard. Switched to an atomic `reserve_spend` SQL function that fails closed. Another: modelling Mistral batch/caching at 50%/90% from memory, reversed to "none" when the official page didn't confirm them.

## 3. How your intake prompt evolved: one input that broke an early version
TODO. You must supply a real input you tried. Candidates visible in the prompt history: "GPT-4-class" originally mapped to a single model without being flagged as inferred; "tags 200k tickets nightly" needed an explicit rule (nightly × N × 30) to avoid requests/day vs month mistakes. Show the actual failing input and output from your own testing, then the rule that fixed it. See `PROMPTS.md`.

## 4. How you used AI coding tools
TODO. Be specific and honest. Facts for this build: Claude was used to generate and extend the Next.js app, the engine fixes, the API routes, tests and the documents; pricing was researched by reading provider pages through a fetch tool, and some pages were cached copies or third-party trackers. What you **should not** have trusted AI with, and one time it was wrong and you caught it. Real example from this build: the first price table was written from model memory and the lineup was out of date; the second example is the routing bug above (the original code looked right). If you wrote the first engine yourself and Claude extended it, say which parts.

## 5. Self-rating (1 to 10) with one sentence each
TODO: your own numbers.
- Discipline: ?/10 because …
- Code quality: ?/10 because …
- Design sense: ?/10 because …
- Problem-solving: ?/10 because …
- Product thinking: ?/10 because …
