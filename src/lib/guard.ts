import { reserveSpend } from "./db";

/**
 * Per-IP sliding-window rate limiter (in memory). On serverless each warm instance has its own counters, so this is a
 * best-effort first line of defence; the HARD limit on LLM money is the DB-backed daily cap below + the provider-side
 * workspace spend limit (see ARCHITECTURE.md). Both together keep spend < $5/day regardless of what visitors do.
 */
const hits = new Map<string, number[]>();
export function allow(bucket: string, ip: string, max: number, windowMs: number, now = Date.now()): boolean {
  const k = `${bucket}:${ip}`;
  const recent = (hits.get(k) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) { hits.set(k, recent); return false; }
  hits.set(k, [...recent, now]);
  if (hits.size > 5000) for (const [key, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(key); // bound memory
  return true;
}
export const LIMITS = {
  intake: { max: 5, windowMs: 10 * 60_000 },
  report: { max: 30, windowMs: 10 * 60_000 },
  lead: { max: 4, windowMs: 10 * 60_000 },
} as const;

export function clientIp(req: Request): string {
  return req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/**
 * Worst-case cost of one intake call on claude-haiku-5-5 ($0.10 in / $0.50 out per 1M):
 * ~1,200 input tokens (system prompt ~700 + 1,500 chars of user text ~400) = $0.00012, max 1,200 output tokens = $0.0006.
 * ~$0.00072 total; we reserve $0.002 (2.7x headroom) so a price change or a longer prompt can't breach the cap.
 */
export const WORST_CASE_CALL_USD = 0.002;
export const DEFAULT_DAILY_CAP_USD = 3;
export const HARD_MAX_CAP_USD = 5;
export const dailyCap = () => {
  const n = Number(process.env.INTAKE_DAILY_CAP_USD ?? DEFAULT_DAILY_CAP_USD);
  return Math.min(Number.isFinite(n) && n > 0 ? n : DEFAULT_DAILY_CAP_USD, HARD_MAX_CAP_USD); // can never exceed the brief's $5
};
export function reserveBudget(now = new Date()): Promise<boolean> {
  return reserveSpend(now.toISOString().slice(0, 10), WORST_CASE_CALL_USD, dailyCap());
}
