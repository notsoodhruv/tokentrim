export type Provider = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "llama-groq";
export type Size = "flagship" | "mid" | "small";
export type Task = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type Quality = "frontier" | "good" | "cheapest";
/** 1 = frontier-grade for the task, 2 = good, 3 = acceptable if cheapest wins, 4 = not recommended */
export type Tier = 1 | 2 | 3 | 4;

export interface Model {
  id: string; provider: Provider; name: string; size: Size;
  /** USD per 1M tokens, standard (synchronous) tier, prompts <= the provider's first price tier */
  inPer1M: number; outPer1M: number;
  /** USD per 1M cached-read tokens; null = no (verified) prompt caching */
  cacheReadPer1M: number | null;
  /** USD per 1M tokens to WRITE the cache; null = no separate write fee (cache miss costs the normal input price) */
  cacheWritePer1M: number | null;
  /** fraction off list price for the batch API (0 = no verified batch API) */
  batchDiscount: number;
  /** official pricing page (must also appear in PRICING_SOURCES.md) */
  source: string;
  /** ISO date the price was last checked against `source` */
  checked: string;
}
export interface WorkloadLine {
  label: string; modelId: string; requestsPerMonth: number;
  inputTokens: number; outputTokens: number; task: Task; quality: Quality;
  /** 0..1 share of input that is a repeated prefix */
  prefixShare: number;
  /** 0..1 share of requests that can wait up to 24h */
  batchShare: number;
}
export type LeverName = "downgrade" | "routing" | "caching" | "batch" | "committed";
export interface LineResult {
  label: string; currentModelId: string; currentCost: number; optimisedCost: number;
  finalMix: { modelId: string; share: number }[];
  levers: Record<LeverName, number>; // $ saved by each lever, applied in this order
  top3: { modelId: string; tier: Tier; monthlyCost: number; tradeoff: string }[];
  reason: string;
}
export type Verdict = "meterline" | "meaningful" | "marginal";
export interface WorkloadResult {
  lines: LineResult[]; currentMonthly: number; optimisedMonthly: number;
  monthlySavings: number; annualSavings: number; levers: Record<LeverName, number>;
  verdict: Verdict;
}
