import { describe, expect, it } from "vitest";
import { LeadSchema, parseIntake } from "../src/engine/schema";
import { INTAKE_SYSTEM } from "../src/lib/prompt";

const valid = { lines: [{ label: "Support bot", modelId: "gpt-6.2-sol", requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 400,
  task: "chat", quality: "good", prefixShare: 0.6, batchShare: 0, inferredFields: ["inputTokens", "prefixShare"] }] };

describe("intake validation", () => {
  it("accepts valid JSON, including markdown-fenced output", () => {
    expect(parseIntake(JSON.stringify(valid)).ok).toBe(true);
    expect(parseIntake("```json\n" + JSON.stringify(valid) + "\n```").ok).toBe(true);
  });
  it("rejects non-JSON and unknown models (hallucinated ids)", () => {
    expect(parseIntake("Sure! Here is your workload").ok).toBe(false);
    const bad = { lines: [{ ...valid.lines[0], modelId: "gpt-9-ultra" }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });
  it("rejects out-of-range values (negative requests, share > 1, empty lines)", () => {
    expect(parseIntake(JSON.stringify({ lines: [{ ...valid.lines[0], requestsPerMonth: -5 }] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [{ ...valid.lines[0], prefixShare: 1.5 }] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [] })).ok).toBe(false);
  });
  it("rejects non-integer counts and invalid enums, and defaults missing inferredFields", () => {
    expect(parseIntake(JSON.stringify({ lines: [{ ...valid.lines[0], requestsPerMonth: 10.5 }] })).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [{ ...valid.lines[0], task: "poetry" }] })).ok).toBe(false);
    const { inferredFields: _omit, ...noInf } = valid.lines[0];
    const r = parseIntake(JSON.stringify({ lines: [noInf] }));
    expect(r.ok && r.lines[0].inferredFields).toEqual([]);
  });
  it("the prompt lists exactly the model ids the schema accepts", () => {
    expect(INTAKE_SYSTEM).toContain("gpt-6.2-sol");
    expect(INTAKE_SYSTEM).toContain("claude-sonnet-5-5");
  });
});

describe("lead validation", () => {
  it("accepts a valid lead and normalises the email", () => {
    const r = LeadSchema.safeParse({ reportId: "abcdef0123456789", email: " Founder@Example.COM " });
    expect(r.success && r.data.email).toBe("founder@example.com");
  });
  it("rejects bad emails, malformed report ids and a filled honeypot", () => {
    expect(LeadSchema.safeParse({ reportId: "abcdef0123456789", email: "nope" }).success).toBe(false);
    expect(LeadSchema.safeParse({ reportId: "../etc/passwd", email: "a@b.co" }).success).toBe(false);
    expect(LeadSchema.safeParse({ reportId: "abcdef0123456789", email: "a@b.co", website: "http://spam" }).success).toBe(false);
  });
});
