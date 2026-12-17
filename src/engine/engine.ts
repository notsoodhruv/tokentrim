import { MODELS, getModel } from "./models";
import { MAX_TIER, tierFor } from "./tiers";
import type { LeverName, LineResult, Model, Verdict, WorkloadLine, WorkloadResult } from "./types";

/** Assumptions (all surfaced in the UI and ARCHITECTURE.md): */
export const COMMITTED_DISCOUNT = 0.2; // flat 20% off list, per brief
/**
 * Routing: 60% of requests are assumed "easy" enough for a small model. This is an ASSUMPTION, not a measurement:
 * in most production traffic a long tail of short, templated requests dominates, but every team differs, so we
 * show it next to the number and keep it conservative (we do not assume >60%).
 */
export const ROUTE_EASY_SHARE = 0.6;
/** Share of cacheable prefix tokens that hit the cache (the rest pay the write/miss price). Assumed. */
export const CACHE_HIT_RATE = 0.9;
export const MARGINAL_BELOW = 50;      // $/mo
export const METERLINE_ABOVE = 1000;   // $/mo
export const LEVER_ORDER: LeverName[] = ["downgrade", "routing", "caching", "batch", "committed"];

interface Flags { cache: boolean; batch: boolean }
type Mix = { model: Model; share: number }[];

/** Effective $/1M for cacheable prefix tokens: hits at the read price, misses at the write (or normal input) price. Never worse than uncached. */
export function cachedPrefixPrice(m: Model): number {
  if (m.cacheReadPer1M === null) return m.inPer1M;
  const miss = m.cacheWritePer1M ?? m.inPer1M;
  return Math.min(m.inPer1M, CACHE_HIT_RATE * m.cacheReadPer1M + (1 - CACHE_HIT_RATE) * miss);
}

/**
 * Monthly $ for 100% of a line's traffic on one model.
 * Batch discount applies to the share of requests that can wait, on uncached input and output only.
 * Cached tokens are NOT double-discounted by batch (conservative: providers differ on whether the two stack).
 */
export function monthlyCost(m: Model, l: WorkloadLine, f: Flags): number {
  const prefix = f.cache ? l.inputTokens * l.prefixShare : 0;
  const rest = l.inputTokens - prefix;
  const b = f.batch ? l.batchShare * m.batchDiscount : 0;
  const perReq = ((rest * m.inPer1M + l.outputTokens * m.outPer1M) * (1 - b) + prefix * cachedPrefixPrice(m)) / 1e6;
  return perReq * l.requestsPerMonth;
}
const mixCost = (mix: Mix, l: WorkloadLine, f: Flags) =>
  mix.reduce((s, c) => s + c.share * monthlyCost(c.model, l, f), 0);

const PLAIN: Flags = { cache: false, batch: false };
const FULL: Flags = { cache: true, batch: true };

export function analyseLine(l: WorkloadLine): LineResult {
  const current = getModel(l.modelId);
  const allowed = MAX_TIER[l.quality];

  // Models whose tier meets the user's bar for this task (the current model is always kept as an option).
  // Ranked by what they'd cost AFTER caching+batch, so we recommend the genuinely cheapest, not the cheapest list price.
  const eligible = MODELS.filter((m) => tierFor(m, l.task) <= allowed || m.id === current.id)
    .sort((a, b) => monthlyCost(a, l, FULL) - monthlyCost(b, l, FULL));
  const best = eligible[0];

  // Lever order: downgrade -> routing -> caching -> batch -> committed. Each lever is measured on the mix
  // produced by the previous ones, so savings are marginal and sum exactly to the total (nothing double-counted).
  // Caching/batch are therefore valued on the model(s) you END UP on, not the one you replaced.
  const base = monthlyCost(current, l, PLAIN);
  let mix: Mix = [{ model: current, share: 1 }];
  const downgrade = best.id !== current.id && monthlyCost(best, l, PLAIN) < base * 0.999;
  if (downgrade) mix = [{ model: best, share: 1 }];
  const afterDowngrade = mixCost(mix, l, PLAIN);

  // Routing only if we did NOT already move everything to the cheapest eligible model, and quality isn't "frontier".
  // Routed-to model is a small model that is acceptable (tier <= 3) for "easy" traffic even when the main bar is stricter.
  let afterRouting = afterDowngrade;
  let routeTarget: Model | undefined;
  if (!downgrade && l.quality !== "frontier") {
    routeTarget = MODELS.filter((m) => m.size === "small" && tierFor(m, l.task) <= 3 && m.id !== current.id)
      .sort((a, b) => monthlyCost(a, l, PLAIN) - monthlyCost(b, l, PLAIN))[0];
    if (routeTarget) {
      const routed: Mix = [{ model: routeTarget, share: ROUTE_EASY_SHARE }, { model: current, share: 1 - ROUTE_EASY_SHARE }];
      if (mixCost(routed, l, PLAIN) < afterDowngrade * 0.999) { mix = routed; afterRouting = mixCost(mix, l, PLAIN); }
      else routeTarget = undefined;
    }
  }
  const routed = mix.length > 1;
  const afterCaching = mixCost(mix, l, { cache: true, batch: false });
  const afterBatch = mixCost(mix, l, FULL);
  const final = afterBatch * (1 - COMMITTED_DISCOUNT);

  const levers: Record<LeverName, number> = {
    downgrade: base - afterDowngrade, routing: afterDowngrade - afterRouting,
    caching: afterRouting - afterCaching, batch: afterCaching - afterBatch, committed: afterBatch - final,
  };
  const top3 = eligible.slice(0, 3).map((m) => {
    const t = tierFor(m, l.task);
    return { modelId: m.id, tier: t, monthlyCost: monthlyCost(m, l, FULL),
      tradeoff: m.id === current.id ? "Your current model (no migration risk)" :
        t === 1 ? "Frontier-grade for this task" :
        t === 2 ? "Good enough for most traffic; spot-check edge cases" : "Cheapest; validate on your own evals first" };
  });
  const parts = [downgrade && `move to ${best.name}`,
    routed && `route ${Math.round(ROUTE_EASY_SHARE * 100)}% of easy requests to ${routeTarget!.name}`,
    levers.caching > 0.005 && "cache the repeated prefix", levers.batch > 0.005 && "batch the delay-tolerant share"].filter(Boolean);
  return { label: l.label, currentModelId: current.id, currentCost: base, optimisedCost: final,
    finalMix: mix.map((c) => ({ modelId: c.model.id, share: c.share })), levers, top3,
    reason: parts.length ? `${parts.join(", ")}, then apply the 20% committed discount.` : "Already efficient: only the committed discount applies." };
}

export function verdictFor(monthlySavings: number): Verdict {
  return monthlySavings > METERLINE_ABOVE ? "meterline" : monthlySavings < MARGINAL_BELOW ? "marginal" : "meaningful";
}

export function analyseWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyseLine);
  const sum = (f: (r: LineResult) => number) => results.reduce((s, r) => s + f(r), 0);
  const levers = LEVER_ORDER.reduce((o, k) => ({ ...o, [k]: sum((r) => r.levers[k]) }), {} as Record<LeverName, number>);
  const currentMonthly = sum((r) => r.currentCost), optimisedMonthly = sum((r) => r.optimisedCost);
  const monthlySavings = currentMonthly - optimisedMonthly;
  return { lines: results, currentMonthly, optimisedMonthly, monthlySavings, annualSavings: monthlySavings * 12, levers,
    verdict: verdictFor(monthlySavings) };
}
