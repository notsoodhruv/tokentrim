import { NextResponse } from "next/server";
import { LeadSchema } from "@/engine/schema";
import { getReport, saveLead } from "@/lib/db";
import { sendReportEmail } from "@/lib/email";
import { LIMITS, allow, clientIp } from "@/lib/guard";
import { siteUrl } from "@/lib/site";

const fail = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

export async function POST(req: Request) {
  if (!allow("lead", clientIp(req), LIMITS.lead.max, LIMITS.lead.windowMs)) return fail("Too many submissions. Please try again later.", 429);
  let body: unknown;
  try { body = await req.json(); } catch { return fail("Invalid request", 400); }
  // Honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
  if (typeof (body as { website?: unknown })?.website === "string" && (body as { website: string }).website.length > 0) return NextResponse.json({ ok: true });
  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) return fail("Please enter a valid email address.", 400);
  const lead = parsed.data;
  const report = await getReport(lead.reportId);
  if (!report) return fail("That report no longer exists. Please run the calculation again.", 404);
  try {
    await saveLead({ reportId: lead.reportId, email: lead.email, company: lead.company, role: lead.role, spendBand: lead.spendBand, kind: lead.kind });
  } catch { return fail("Could not save your details. Please try again.", 502); }
  const emailed = await sendReportEmail(lead.email, `${siteUrl()}/r/${lead.reportId}`, report.result.annualSavings, lead.kind);
  return NextResponse.json({ ok: true, emailed });
}
