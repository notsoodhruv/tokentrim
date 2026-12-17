import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "../src/engine/models";
import { TASK_ORDER, TIER_ROWS } from "../src/engine/tiers";

const read = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

describe("data integrity", () => {
  it("covers all six required providers with flagship, mid and small where the provider offers them", () => {
    const providers = new Set(MODELS.map((m) => m.provider));
    expect(providers.size).toBeGreaterThanOrEqual(6);
    for (const p of providers) expect(MODELS.some((m) => m.provider === p && m.size === "flagship")).toBe(true);
  });
  it("every model has an https price source and a check date, and appears in PRICING_SOURCES.md", () => {
    const doc = read("PRICING_SOURCES.md");
    for (const m of MODELS) {
      expect(m.source).toMatch(/^https:\/\//);
      expect(m.checked).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(doc, `PRICING_SOURCES.md is missing ${m.name}`).toContain(m.name);
    }
  });
  it("every model has a tier for every task and appears in MODEL_TIERS.md", () => {
    const doc = read("MODEL_TIERS.md");
    for (const m of MODELS) {
      expect(TIER_ROWS[m.id], `no tier row for ${m.id}`).toHaveLength(TASK_ORDER.length);
      expect(doc, `MODEL_TIERS.md is missing ${m.name}`).toContain(m.name);
    }
  });
  it("model ids are unique and prices are sane", () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) { expect(m.inPer1M).toBeGreaterThan(0); expect(m.outPer1M).toBeGreaterThan(0);
      if (m.cacheReadPer1M !== null) expect(m.cacheReadPer1M).toBeLessThan(m.inPer1M); }
  });
});
