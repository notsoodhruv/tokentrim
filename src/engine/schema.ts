import { z } from "zod";
import { MODELS } from "./models";

const ids = MODELS.map((m) => m.id) as [string, ...string[]];
const inferred = z.array(z.string()).default([]);
const TASKS = ["chat", "classification", "summarisation", "code", "rag", "agentic"] as const;
const QUALITY = ["frontier", "good", "cheapest"] as const;

/** A workload line exactly as the engine consumes it (also validates anything a client posts to /api/report). */
export const WorkloadLineSchema = z.object({
  label: z.string().trim().min(1).max(80),
  modelId: z.enum(ids),
  requestsPerMonth: z.number().int().min(1).max(1e10),
  inputTokens: z.number().int().min(1).max(2_000_000),
  outputTokens: z.number().int().min(1).max(200_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  prefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
});
export const WorkloadSchema = z.object({ lines: z.array(WorkloadLineSchema).min(1).max(10) });

export const IntakeLineSchema = WorkloadLineSchema.extend({
  /** field names the LLM guessed rather than read from the text; UI marks these */
  inferredFields: inferred,
});
export const IntakeSchema = z.object({ lines: z.array(IntakeLineSchema).min(1).max(10) });
export type IntakeLine = z.infer<typeof IntakeLineSchema>;

export type IntakeResult = { ok: true; lines: IntakeLine[] } | { ok: false; error: string };
/** Parse raw LLM output. Any failure => {ok:false}; caller falls back to the manual form. */
export function parseIntake(raw: string): IntakeResult {
  const text = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  let json: unknown;
  try { json = JSON.parse(text); } catch { return { ok: false, error: "Response was not valid JSON" }; }
  const r = IntakeSchema.safeParse(json);
  return r.success ? { ok: true, lines: r.data.lines } : { ok: false, error: r.error.issues[0]?.message ?? "Schema mismatch" };
}

export const LeadSchema = z.object({
  reportId: z.string().regex(/^[a-z0-9]{8,24}$/),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z.enum(["<1k", "1k-10k", "10k-50k", "50k+"]).optional(),
  kind: z.enum(["report", "price_alert", "call"]).default("report"),
  /** honeypot: real users never fill this in */
  website: z.string().max(0).optional(),
});
export type LeadInput = z.infer<typeof LeadSchema>;
