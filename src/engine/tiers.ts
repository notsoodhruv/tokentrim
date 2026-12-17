import type { Model, Quality, Task, Tier } from "./types";
/**
 * Quality tier per model per task. 1 = frontier-grade, 2 = good, 3 = acceptable only if cheapest wins, 4 = not recommended.
 * Column order: chat, classification, summarisation, code, rag, agentic.
 * Every row is justified (with sources and where judgement was used) in MODEL_TIERS.md; a test keeps the two in sync.
 */
const ORDER: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const ROWS: Record<string, Tier[]> = {
  //                                   chat cls sum code rag agent
  "gpt-6.3-astra":        [1, 1, 1, 1, 1, 1],
  "claude-fable-5-2":     [1, 1, 1, 1, 1, 1],
  "claude-opus-5-5":      [1, 1, 1, 1, 1, 1],
  "gemini-4-argon":       [1, 1, 1, 1, 1, 1],
  "gpt-6.2-sol":          [2, 1, 2, 2, 2, 3],
  "claude-sonnet-5-5":    [2, 1, 2, 2, 2, 3],
  "gpt-6.1-terra":        [2, 1, 2, 3, 2, 3],
  "gemini-3.8-flash":     [2, 1, 2, 3, 2, 3],
  "mistral-large-4":      [2, 1, 2, 3, 2, 3],
  "deepseek-v4-pro":      [2, 1, 2, 2, 2, 3],
  "gpt-6-luna":           [3, 2, 2, 4, 3, 4],
  "claude-haiku-5-5":     [3, 2, 2, 4, 3, 4],
  "gemini-3.5-flash-lite":[3, 2, 2, 4, 3, 4],
  "mistral-small-4":      [3, 2, 2, 3, 3, 4],
  "deepseek-flash":       [3, 2, 2, 3, 3, 4],
  "llama-3-3-70b-groq":   [3, 2, 3, 4, 3, 4],
  "llama-4-scout-groq":   [3, 2, 2, 4, 3, 4],
  "ministral-3-3b":       [4, 2, 3, 4, 4, 4],
  "llama-3-1-8b-groq":    [4, 2, 3, 4, 4, 4],
};
export const TIER_ROWS = ROWS;
export const TASK_ORDER = ORDER;
export const tierFor = (m: Model, task: Task): Tier => {
  const row = ROWS[m.id];
  return row ? row[ORDER.indexOf(task)] : 4; // unknown model => never recommended
};
export const MAX_TIER: Record<Quality, Tier> = { frontier: 1, good: 2, cheapest: 3 };
