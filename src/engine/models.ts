import type { Model } from "./types";
/**
 * Prices in USD per 1M tokens. Every row must also appear in PRICING_SOURCES.md (a test enforces this).
 * Re-check each row against its `source` on the day you submit - providers change prices often.
 * Notes on judgement calls (DeepSeek has no mid-tier, Mistral Medium missing, etc.) live in PRICING_SOURCES.md.
 */
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://groq.com/pricing";

const M = (id: string, provider: Model["provider"], name: string, size: Model["size"],
  inPer1M: number, outPer1M: number, cacheReadPer1M: number | null, cacheWritePer1M: number | null,
  batchDiscount: number, source: string, checked: string): Model =>
  ({ id, provider, name, size, inPer1M, outPer1M, cacheReadPer1M, cacheWritePer1M, batchDiscount, source, checked });

export const MODELS: Model[] = [
  // OpenAI: caching is automatic (no write fee). Batch = exactly half of standard.
  M("gpt-6.3-astra", "openai", "GPT-6.3 Astra", "flagship", 8, 40, 0.4, null, 0.5, OPENAI, "2026-12-16"),
  M("gpt-6.2-sol", "openai", "GPT-6.2 Sol", "mid", 2, 10, 0.1, null, 0.5, OPENAI, "2026-12-16"),
  M("gpt-6.1-terra", "openai", "GPT-6.1 Terra", "mid", 1, 5, 0.05, null, 0.5, OPENAI, "2026-12-16"),
  M("gpt-6-luna", "openai", "GPT-6 Luna", "small", 0.1, 0.5, 0.01, null, 0.5, OPENAI, "2026-12-16"),
  // Anthropic: explicit caching with a write premium (5-minute TTL write price). Batch = 50%. Haiku 5.5 uses the <=100k-prompt price.
  M("claude-fable-5-2", "anthropic", "Claude Fable 5.2", "flagship", 8, 40, 0.2, 10, 0.5, ANTHROPIC, "2026-12-16"),
  M("claude-opus-5-5", "anthropic", "Claude Opus 5.5", "flagship", 4, 20, 0.2, 5, 0.5, ANTHROPIC, "2026-12-16"),
  M("claude-sonnet-5-5", "anthropic", "Claude Sonnet 5.5", "mid", 2, 10, 0.1, 2.5, 0.5, ANTHROPIC, "2026-12-16"),
  M("claude-haiku-5-5", "anthropic", "Claude Haiku 5.5", "small", 0.1, 0.5, 0.01, 0.125, 0.5, ANTHROPIC, "2026-12-16"),
  // Google: implicit caching (read price only; storage fee ignored). Flagship price is the post-1 Dec 2026 price. Batch = 50%.
  M("gemini-4-argon", "google", "Gemini 4 Argon", "flagship", 4, 20, 0.2, null, 0.5, GOOGLE, "2026-12-16"),
  M("gemini-3.8-flash", "google", "Gemini 3.8 Flash", "mid", 0.75, 3.75, 0.075, null, 0.5, GOOGLE, "2026-12-16"),
  M("gemini-3.5-flash-lite", "google", "Gemini 3.5 Flash-Lite", "small", 0.3, 2.5, 0.03, null, 0.5, GOOGLE, "2026-12-16"),
  // Mistral: no batch discount or cache price verified on the dated page => both left at "none" (conservative).
  M("mistral-large-4", "mistral", "Mistral Large 4", "flagship", 0.7, 2.1, null, null, 0, MISTRAL, "2026-12-16"),
  M("mistral-small-4", "mistral", "Mistral Small 4", "mid", 0.15, 0.6, null, null, 0, MISTRAL, "2026-12-16"),
  M("ministral-3-3b", "mistral", "Ministral 3 3B", "small", 0.1, 0.1, null, null, 0, MISTRAL, "2026-12-16"),
  // DeepSeek ships two API models => flagship + small, no mid. Peak-hour rates used (off-peak is half). No batch API.
  M("deepseek-v4-pro", "deepseek", "DeepSeek V4 Pro", "flagship", 1.32, 3.96, 0.044, null, 0, DEEPSEEK, "2026-12-16"),
  M("deepseek-flash", "deepseek", "DeepSeek Flash", "small", 0.3, 1.2, 0.006, null, 0, DEEPSEEK, "2026-12-15"),
  // Groq-hosted open weights. Official page not machine-readable; matches 2 third-party trackers (see PRICING_SOURCES.md). Llama caching not verified => none.
  M("llama-3-3-70b-groq", "llama-groq", "Llama 3.3 70B (Groq)", "flagship", 0.59, 0.79, null, null, 0.5, GROQ, "2026-12-16"),
  M("llama-4-scout-groq", "llama-groq", "Llama 4 Scout (Groq)", "mid", 0.11, 0.34, null, null, 0.5, GROQ, "2026-12-16"),
  M("llama-3-1-8b-groq", "llama-groq", "Llama 3.1 8B Instant (Groq)", "small", 0.05, 0.08, null, null, 0.5, GROQ, "2026-12-16"),
];
export const getModel = (id: string): Model => {
  const m = MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`Unknown model: ${id}`);
  return m;
};
export const PROVIDER_LABEL: Record<Model["provider"], string> = {
  openai: "OpenAI", anthropic: "Anthropic", google: "Google", mistral: "Mistral", deepseek: "DeepSeek", "llama-groq": "Llama on Groq",
};
