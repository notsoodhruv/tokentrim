import { describe, expect, it } from "vitest";
import { analyseLine, analyseWorkload, cachedPrefixPrice, monthlyCost, verdictFor } from "../src/engine/engine";
import { getModel } from "../src/engine/models";
import { tierFor } from "../src/engine/tiers";
import type { WorkloadLine } from "../src/engine/types";

const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({ label: "x", modelId: "gpt-6.3-astra", requestsPerMonth: 100_000,
  inputTokens: 2000, outputTokens: 300, task: "chat", quality: "good", prefixShare: 0.5, batchShare: 0.2, ...o });
const PLAIN = { cache: false, batch: false };

describe("cost engine", () => {
  it("computes current cost from list prices", () => {
    const l = line({ prefixShare: 0, batchShare: 0 });
    // (2000*8 + 300*40)/1e6 * 100k = 2800
    expect(monthlyCost(getModel("gpt-6.3-astra"), l, PLAIN)).toBeCloseTo(2800, 5);
  });
  it("lever savings sum exactly to total savings (no double counting)", () => {
    for (const modelId of ["claude-opus-5-5", "gpt-6.3-astra", "gemini-4-argon", "mistral-large-4"]) {
      const r = analyseLine(line({ modelId }));
      const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
      expect(sum).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
    }
  });
  it("caching is valued on the recommended model, not the replaced one", () => {
    const l = line({ modelId: "claude-opus-5-5", batchShare: 0, quality: "cheapest" });
    const r = analyseLine(l);
    expect(r.levers.downgrade).toBeGreaterThan(0);
    const newModel = getModel(r.finalMix[0].modelId);
    expect(newModel.id).not.toBe("claude-opus-5-5");
    const expected = monthlyCost(newModel, l, PLAIN) - monthlyCost(newModel, l, { cache: true, batch: false });
    expect(r.levers.caching).toBeCloseTo(expected, 6);
    const old = getModel("claude-opus-5-5");
    expect(r.levers.caching).toBeLessThan(monthlyCost(old, l, PLAIN) - monthlyCost(old, l, { cache: true, batch: false }));
  });
  it("'must stay frontier' never recommends a model below tier 1", () => {
    for (const task of ["chat", "agentic", "code"] as const) {
      const r = analyseLine(line({ quality: "frontier", task }));
      for (const c of r.finalMix) expect(tierFor(getModel(c.modelId), task)).toBe(1);
    }
  });
  it("no routing savings when everything already moved to the cheapest eligible model", () => {
    const r = analyseLine(line({ modelId: "claude-opus-5-5", quality: "cheapest", task: "classification" }));
    expect(r.levers.downgrade).toBeGreaterThan(0);
    expect(r.levers.routing).toBe(0);
  });
  it("routes easy traffic to a small model when the current model is already the cheapest one that meets the bar (no downgrade left)", () => {
    const r = analyseLine(line({ modelId: "mistral-large-4", quality: "good", task: "chat", prefixShare: 0, batchShare: 0 }));
    expect(r.levers.routing).toBeGreaterThan(0);
    expect(r.finalMix.length).toBe(2);
    expect(r.finalMix.reduce((s, c) => s + c.share, 0)).toBeCloseTo(1, 9);
  });
  it("never recommends routing for a 'must stay frontier' requirement", () => {
    const r = analyseLine(line({ quality: "frontier" }));
    expect(r.levers.routing).toBe(0);
  });
  it("does not invent savings on an already-cheap setup", () => {
    const r = analyseWorkload([line({ modelId: "llama-3-1-8b-groq", requestsPerMonth: 1000, quality: "cheapest" })]);
    expect(r.verdict).toBe("marginal");
    expect(r.optimisedMonthly).toBeLessThanOrEqual(r.currentMonthly);
  });
  it("applies a flat 20% committed discount last", () => {
    const l = line({ modelId: "llama-3-1-8b-groq", quality: "frontier", prefixShare: 0, batchShare: 0, task: "chat" });
    const r = analyseLine(l);
    expect(r.levers.committed).toBeCloseTo(r.currentCost * 0.2, 6);
  });
  it("flags >$1,000/mo savings for Meterline and <$50 as marginal", () => {
    expect(analyseWorkload([line({ modelId: "claude-opus-5-5", requestsPerMonth: 2_000_000 })]).verdict).toBe("meterline");
    expect(verdictFor(49.99)).toBe("marginal");
    expect(verdictFor(500)).toBe("meaningful");
  });
  it("batch pricing only discounts the batchable share, and not on providers without a batch API", () => {
    const l = line({ prefixShare: 0, batchShare: 0.5 });
    const full = monthlyCost(getModel("gpt-6.2-sol"), l, PLAIN);
    expect(monthlyCost(getModel("gpt-6.2-sol"), l, { cache: false, batch: true })).toBeCloseTo(full * 0.75, 6); // 50% on half the traffic
    expect(monthlyCost(getModel("deepseek-v4-pro"), l, { cache: false, batch: true })).toBeCloseTo(monthlyCost(getModel("deepseek-v4-pro"), l, PLAIN), 9);
  });
  it("prompt caching includes Anthropic's write premium and is never worse than uncached", () => {
    const sonnet = getModel("claude-sonnet-5-5");
    // 90% hits at $0.10 + 10% writes at $2.50 = $0.34 per 1M, well below $2.00 input
    expect(cachedPrefixPrice(sonnet)).toBeCloseTo(0.9 * 0.1 + 0.1 * 2.5, 9);
    expect(cachedPrefixPrice(getModel("mistral-large-4"))).toBe(0.7); // no verified caching => no discount
    expect(cachedPrefixPrice(getModel("gpt-6-luna"))).toBeLessThanOrEqual(getModel("gpt-6-luna").inPer1M);
  });
});
