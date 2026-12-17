export const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: Math.abs(n) < 10 ? 2 : 0 });
export const TIER_LABEL: Record<number, string> = { 1: "Tier 1 · frontier", 2: "Tier 2 · good", 3: "Tier 3 · budget", 4: "Tier 4 · not advised" };
export const LEVER_LABEL: Record<string, string> = {
  downgrade: "Model downgrade", routing: "Routing", caching: "Prompt caching", batch: "Batch pricing", committed: "Committed capacity (20%)",
};
export const LEVER_HELP: Record<string, string> = {
  downgrade: "Move to the cheapest model that meets your quality bar for this task.",
  routing: "Send easy requests (assumed 60%) to a small model; the rest stay put.",
  caching: "Cache the repeated prefix at each provider's real cache price (90% hit rate assumed).",
  batch: "Use the 50% batch API for the share of traffic that can wait 24h.",
  committed: "Meterline committed-use capacity: flat 20% off list (assumed).",
};
