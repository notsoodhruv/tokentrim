import { describe, expect, it } from "vitest";
import { allow, dailyCap, reserveBudget, WORST_CASE_CALL_USD } from "../src/lib/guard";

describe("abuse protection", () => {
  it("rate limits per IP within the window and recovers after it", () => {
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(allow("t1", "1.1.1.1", 3, 60_000, t + i)).toBe(true);
    expect(allow("t1", "1.1.1.1", 3, 60_000, t + 10)).toBe(false);
    expect(allow("t1", "2.2.2.2", 3, 60_000, t + 10)).toBe(true); // other IPs unaffected
    expect(allow("t1", "1.1.1.1", 3, 60_000, t + 61_000)).toBe(true);
  });
  it("daily cap can never exceed the brief's $5, even if misconfigured", () => {
    process.env.INTAKE_DAILY_CAP_USD = "500";
    expect(dailyCap()).toBe(5);
    process.env.INTAKE_DAILY_CAP_USD = "garbage";
    expect(dailyCap()).toBe(3);
    delete process.env.INTAKE_DAILY_CAP_USD;
  });
  it("hard-stops LLM spending once the cap is reached", async () => {
    process.env.INTAKE_DAILY_CAP_USD = String(WORST_CASE_CALL_USD * 3 + 1e-9);
    const day = new Date("2031-01-01T00:00:00Z");
    expect(await reserveBudget(day)).toBe(true);
    expect(await reserveBudget(day)).toBe(true);
    expect(await reserveBudget(day)).toBe(true);
    expect(await reserveBudget(day)).toBe(false);
    expect(await reserveBudget(new Date("2031-01-02T00:00:00Z"))).toBe(true); // new day, fresh budget
    delete process.env.INTAKE_DAILY_CAP_USD;
  });
});
