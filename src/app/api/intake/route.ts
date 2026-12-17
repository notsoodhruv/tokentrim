import { NextResponse } from "next/server";
import { parseIntake } from "@/engine/schema";
import { INTAKE_MAX_TOKENS, INTAKE_MODEL, INTAKE_SYSTEM } from "@/lib/prompt";
import { LIMITS, allow, clientIp, reserveBudget } from "@/lib/guard";

export const maxDuration = 20;
const MAX_INPUT_CHARS = 1500;
const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  const ip = clientIp(req);
  let text = "";
  try { text = String((await req.json()).text ?? ""); } catch { /* fallthrough: empty text fails validation below */ }
  if (text.length < 10 || text.length > MAX_INPUT_CHARS) return fail(`Describe your workload in 10-${MAX_INPUT_CHARS} characters.`, 400);
  if (!allow("intake", ip, LIMITS.intake.max, LIMITS.intake.windowMs))
    return fail("Too many requests. Please use the manual form or try again in a few minutes.", 429);
  // Cap is checked BEFORE the call and fails closed: no key, no budget, or DB unreachable => manual form.
  if (!process.env.ANTHROPIC_API_KEY || !(await reserveBudget()))
    return fail("AI intake is unavailable right now. Please use the manual form.", 503);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST", signal: AbortSignal.timeout(15_000),
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: INTAKE_MODEL, max_tokens: INTAKE_MAX_TOKENS, temperature: 0, system: INTAKE_SYSTEM,
        messages: [{ role: "user", content: text }] }),
    });
    if (!res.ok) return fail("AI intake failed. Please use the manual form.", 502);
    const data = await res.json();
    const parsed = parseIntake(String(data?.content?.[0]?.text ?? ""));
    if (!parsed.ok) return fail("The AI returned something we couldn't use. Please fill the form manually.", 422);
    return NextResponse.json(parsed);
  } catch {
    return fail("AI intake timed out. Please use the manual form.", 504);
  }
}
