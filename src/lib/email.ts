const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Transactional email via Resend's REST API. Returns false (never throws) so a mail outage can't lose the lead. */
export async function sendReportEmail(to: string, reportUrl: string, annualSavings: number, kind: string): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const money = annualSavings.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const alert = kind === "price_alert";
  const subject = alert ? "You're on the TokenTrim price-drop list" : `Your TokenTrim report: ${money}/year potential savings`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto">
<h2>${alert ? "We'll tell you when prices drop" : "Your LLM cost report"}</h2>
<p>${alert ? "Your setup looks efficient already. Here is your report; we'll email you if a price change affects your stack." : `Estimated potential savings: <strong>${esc(money)}/year</strong>.`}</p>
<p><a href="${esc(reportUrl)}" style="background:#3ddc97;color:#04210f;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700">Open your report</a></p>
<p style="color:#666;font-size:12px">Estimates use published list prices and stated assumptions. You received this because you entered your email on TokenTrim.</p></div>`;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(8000),
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from: process.env.RESEND_FROM ?? "TokenTrim <onboarding@resend.dev>", to, subject, html }),
    });
    return res.ok;
  } catch { return false; }
}
