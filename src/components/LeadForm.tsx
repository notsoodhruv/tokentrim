"use client";
import { useState } from "react";
import type { Verdict } from "@/engine/types";

const BAND: [string, string][] = [["<1k", "Under $1k"], ["1k-10k", "$1k–$10k"], ["10k-50k", "$10k–$50k"], ["50k+", "$50k+"]];

export function LeadForm({ reportId, verdict, bookingUrl }: { reportId: string; verdict: Verdict; bookingUrl?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const [emailed, setEmailed] = useState(true);
  const high = verdict === "meterline", low = verdict === "marginal";
  const title = low ? "Tell me when prices drop for my stack" : high ? "Save this report, and talk to Meterline" : "Email me this report";

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy"); setErr(null);
    const call = f.get("call") === "on";
    const body = { reportId, email: f.get("email"), company: f.get("company") || undefined, role: f.get("role") || undefined,
      spendBand: f.get("band") || undefined, website: f.get("website") ?? "", kind: low ? "price_alert" : call ? "call" : "report" };
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!d.ok) { setErr(d.error ?? "Something went wrong."); setState("idle"); return; }
      setEmailed(d.emailed !== false); setState("done");
    } catch { setErr("Network error. Please try again."); setState("idle"); }
  }

  if (state === "done") return (
    <div className="card" role="status"><strong>Done.</strong> {emailed ? "Check your inbox for the report link." : "Saved. (Email delivery is not configured on this deployment; use the share link above.)"}
      {high && bookingUrl && <p><a className="btn" href={bookingUrl}>Pick a time with Meterline</a></p>}</div>
  );
  return (
    <form className="card" onSubmit={submit} aria-labelledby="lead-h" id="lead">
      <h3 id="lead-h" style={{ marginTop: 0 }}>{title}</h3>
      <div className="grid">
        <div><label htmlFor="lead-email">Email</label><input id="lead-email" name="email" type="email" required autoComplete="email" /></div>
        {!low && <>
          <div><label htmlFor="lead-company">Company (optional)</label><input id="lead-company" name="company" autoComplete="organization" maxLength={120} /></div>
          <div><label htmlFor="lead-role">Role (optional)</label><input id="lead-role" name="role" maxLength={80} /></div>
          <div><label htmlFor="lead-band">Monthly LLM spend (optional)</label>
            <select id="lead-band" name="band" defaultValue=""><option value="">Prefer not to say</option>{BAND.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div></>}
      </div>
      {/* honeypot: hidden from people and assistive tech, bots fill it */}
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {high && <p><label className="check"><input type="checkbox" name="call" defaultChecked /> I&rsquo;d like a call with Meterline about capturing these savings</label></p>}
      {err && <p role="alert" className="err">{err}</p>}
      <p><button disabled={state === "busy"}>{state === "busy" ? "Sending…" : low ? "Notify me" : "Email me the report"}</button></p>
      <p className="sub small">Your email and company are never shown on the shared report. No spam; one email with your link{low ? ", then only price changes that affect you" : ""}.</p>
    </form>
  );
}
