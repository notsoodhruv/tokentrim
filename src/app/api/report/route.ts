import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { analyseWorkload } from "@/engine/engine";
import { WorkloadSchema } from "@/engine/schema";
import { PRICES_AS_OF } from "@/engine/meta";
import { saveReport } from "@/lib/db";
import { LIMITS, allow, clientIp } from "@/lib/guard";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });
const newId = () => randomBytes(8).toString("hex"); // 16 hex chars, unguessable

/** Creates a shareable report. The client sends only workload lines; the server recomputes everything (never trust client numbers). */
export async function POST(req: Request) {
  if (!allow("report", clientIp(req), LIMITS.report.max, LIMITS.report.windowMs)) return fail("Too many reports. Try again shortly.", 429);
  let body: unknown;
  try { body = await req.json(); } catch { return fail("Invalid JSON", 400); }
  const parsed = WorkloadSchema.safeParse(body);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid workload", 400);
  const result = analyseWorkload(parsed.data.lines);
  const id = newId();
  try {
    await saveReport({ id, lines: parsed.data.lines, result, pricedAt: PRICES_AS_OF, createdAt: new Date().toISOString() });
  } catch { return fail("Could not save the report. Your numbers are still shown, but sharing is unavailable.", 502); }
  return NextResponse.json({ ok: true, id, result });
}
