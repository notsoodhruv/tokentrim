# Model quality tiers

Tiers decide which models a recommendation is allowed to use. **1** = frontier-grade for the task, **2** = good (fine for most production traffic), **3** = acceptable only when "cheapest that works" is the goal, **4** = not recommended.
Requirement mapping: "must stay frontier" → tier ≤ 1; "good enough is fine" → tier ≤ 2; "cheapest that works" → tier ≤ 3. (Routing may send *easy* requests to a tier-≤3 small model even under "good enough"; never under "must stay frontier".)
Source of truth in code: `src/engine/tiers.ts`; a test fails if a model is missing here.

## How to read the evidence
Public leaderboards rank *models*, not our six task types, so each task is anchored to the closest public benchmark, and the placement is a **judgement from model size class, price class and provider positioning** wherever a benchmark number for that exact model was not available to the author. Those cells are marked ⚖ (judgement). **Before submitting, fill in the "score" column from the live leaderboard for the models you can find**; the links below are where to look.

| Task | Closest public evidence |
|---|---|
| Chat | LMArena text leaderboard — <https://lmarena.ai/leaderboard> |
| Classification / extraction | No standard public leaderboard for short-label tasks. Provider guidance says small models are appropriate: Anthropic model-choice guide <https://docs.claude.com/en/docs/about-claude/models/choosing-a-model>; OpenAI model docs <https://developers.openai.com/api/docs/models>. ⚖ |
| Summarisation | Vectara hallucination leaderboard (faithful summarisation) — <https://github.com/vectara/hallucination-leaderboard> |
| Code generation | SWE-bench leaderboards — <https://www.swebench.com/>; LMArena WebDev — <https://lmarena.ai/leaderboard> |
| RAG / Q&A | Vectara hallucination leaderboard (grounded answers) — <https://github.com/vectara/hallucination-leaderboard> |
| Agentic / multi-step | Berkeley Function-Calling Leaderboard — <https://gorilla.cs.berkeley.edu/leaderboard.html>; Artificial Analysis — <https://artificialanalysis.ai/> |

Provider model documentation (positioning of each size class): Anthropic <https://docs.claude.com/en/docs/about-claude/models/overview> · OpenAI <https://developers.openai.com/api/docs/models> · Google <https://ai.google.dev/gemini-api/docs/models> · Mistral <https://docs.mistral.ai/getting-started/models/> · DeepSeek <https://api-docs.deepseek.com/> · Groq <https://console.groq.com/docs/models>.

## Placements
Columns: chat · classification · summarisation · code · RAG · agentic.

| Model | Chat | Class. | Summ. | Code | RAG | Agentic | Why / where judgement was used |
|---|---|---|---|---|---|---|---|
| GPT-6.3 Astra | 1 | 1 | 1 | 1 | 1 | 1 | Provider's top model; flagship by price and positioning. |
| Claude Fable 5.2 | 1 | 1 | 1 | 1 | 1 | 1 | Anthropic's top public tier (Mythos-class family). |
| Claude Opus 5.5 | 1 | 1 | 1 | 1 | 1 | 1 | Anthropic's high-end Opus tier. |
| Gemini 4 Argon | 1 | 1 | 1 | 1 | 1 | 1 | Google's flagship. |
| GPT-6.2 Sol | 2 | 1 | 2 | 2 | 2 | 3 | Mid-tier. ⚖ Agentic held at 3: long multi-step chains compound errors, so we require frontier unless the user opts into "cheapest". |
| Claude Sonnet 5.5 | 2 | 1 | 2 | 2 | 2 | 3 | Mid-tier. ⚖ Same agentic caveat; Sonnet-class models are widely used for coding agents, so users who know this can pick "cheapest that works". |
| GPT-6.1 Terra | 2 | 1 | 2 | 3 | 2 | 3 | Cheaper mid-tier. ⚖ Code at 3. |
| Gemini 3.8 Flash | 2 | 1 | 2 | 3 | 2 | 3 | Fast mid-tier. ⚖ |
| Mistral Large 4 | 2 | 1 | 2 | 3 | 2 | 3 | Flagship by name but priced like a mid-tier; placed at 2 not 1 because it is not leading general leaderboards. ⚖ |
| DeepSeek V4 Pro | 2 | 1 | 2 | 2 | 2 | 3 | Strong open-weight-lineage model, priced like a small one. ⚖ |
| GPT-6 Luna | 3 | 2 | 2 | 4 | 3 | 4 | Smallest OpenAI model: good for labelling/extraction and short summaries; weak on code and long chains. ⚖ |
| Claude Haiku 5.5 | 3 | 2 | 2 | 4 | 3 | 4 | Smallest Claude. ⚖ Code held at 4 until a benchmark score justifies more. |
| Gemini 3.5 Flash-Lite | 3 | 2 | 2 | 4 | 3 | 4 | Smallest Gemini. ⚖ |
| Mistral Small 4 | 3 | 2 | 2 | 3 | 3 | 4 | Treated as mid-tier by price (no Medium on the verified page) but rated like a small model. ⚖ |
| DeepSeek Flash | 3 | 2 | 2 | 3 | 3 | 4 | Cheap general model. ⚖ |
| Llama 3.3 70B (Groq) | 3 | 2 | 3 | 4 | 3 | 4 | Older generation; open-weight 70B is solid for extraction, behind current mid-tier models elsewhere. ⚖ |
| Llama 4 Scout (Groq) | 3 | 2 | 2 | 4 | 3 | 4 | Efficient MoE, small active params. ⚖ |
| Ministral 3 3B | 4 | 2 | 3 | 4 | 4 | 4 | 3B parameters: classification/extraction only, with validation. ⚖ |
| Llama 3.1 8B Instant (Groq) | 4 | 2 | 3 | 4 | 4 | 4 | 8B: classification/extraction only. ⚖ |

## Honest limitations
- Most small-model placements for chat/code/agentic are conservative **judgement calls**, deliberately biased toward *not* recommending a downgrade that could hurt quality; the tool's UI tells users to validate any change on their own evals.
- Placement is by task type only: it can't see how hard *your* prompts are. That is why routing uses an explicit assumed split rather than claiming to know.
- TODO for the author before submitting: add the live benchmark score + date next to each ⚖ row where a public score exists.
