"use client";
import { useEffect, useState } from "react";
import { analyseWorkload } from "@/engine/engine";
import { MODELS, PROVIDER_LABEL } from "@/engine/models";
import { WorkloadSchema, WorkloadLineSchema } from "@/engine/schema";
import { PRICES_AS_OF } from "@/engine/meta";
import type { Quality, Task, WorkloadLine, WorkloadResult } from "@/engine/types";
import { LeadForm } from "./LeadForm";
import { ReportView } from "./ReportView";

type Line = WorkloadLine & { inferred?: string[] };
const blank = (): Line => ({ label: "New line", modelId: "gpt-6.2-sol", requestsPerMonth: 10000, inputTokens: 1500, outputTokens: 300,
  task: "chat", quality: "good", prefixShare: 0.3, batchShare: 0 });
const TASKS: [Task, string][] = [["chat", "Chat"], ["classification", "Classification / extraction"], ["summarisation", "Summarisation"],
  ["code", "Code generation"], ["rag", "RAG / Q&A"], ["agentic", "Agentic / multi-step"]];
const QUALITY: [Quality, string][] = [["frontier", "Must stay frontier"], ["good", "Good enough is fine"], ["cheapest", "Cheapest that works"]];
const KEY = "tokentrim:v2";
const BOOKING = process.env.NEXT_PUBLIC_BOOKING_URL;

export function Calculator() {
  const [lines, setLines] = useState<Line[]>([blank()]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [calc, setCalc] = useState(false);
  const [report, setReport] = useState<{ result: WorkloadResult; lines: Line[]; id: string | null } | null>(null);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form state persists across reloads. Anything that no longer matches the schema (old prices/models) is dropped.
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (Array.isArray(raw)) {
        const ok = raw.filter((l) => WorkloadLineSchema.safeParse(l).success);
        if (ok.length) setLines(ok);
      }
      const t = localStorage.getItem(KEY + ":text"); if (t) setText(t);
    } catch { /* storage blocked or corrupt: start fresh */ }
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { localStorage.setItem(KEY, JSON.stringify(lines)); localStorage.setItem(KEY + ":text", text); } catch { /* ignore */ } }, [lines, text, ready]);

  const edit = (i: number, patch: Partial<Line>, key?: string) =>
    setLines((ls) => ls.map((l, j) => j !== i ? l : { ...l, ...patch, inferred: key ? l.inferred?.filter((k) => k !== key) : l.inferred }));

  async function intake() {
    setBusy(true); setMsg(null);
    try {
      const r = await fetch("/api/intake", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
      const d = await r.json();
      if (!d.ok) setMsg({ kind: "err", text: d.error });
      else {
        setLines(d.lines.map((l: Line & { inferredFields: string[] }) => ({ ...l, inferred: l.inferredFields })));
        setReport(null);
        setMsg({ kind: "ok", text: "Review the values below. Fields marked “inferred” were guessed by AI. Edit anything, then press Calculate." });
      }
    } catch { setMsg({ kind: "err", text: "AI intake is unavailable. Please fill in the form manually." }); }
    setBusy(false);
  }

  async function calculate() {
    setMsg(null);
    const clean = lines.map(({ inferred: _i, ...l }) => l);
    const v = WorkloadSchema.safeParse({ lines: clean });
    if (!v.success) {
      const issue = v.error.issues[0];
      const idx = typeof issue.path[1] === "number" ? ` (line ${issue.path[1] + 1})` : "";
      setMsg({ kind: "err", text: `Please check your numbers${idx}: ${issue.path.at(-1) ? String(issue.path.at(-1)) + " " : ""}${issue.message}.` }); return;
    }
    setCalc(true);
    let id: string | null = null;
    let result = analyseWorkload(v.data.lines);
    try {
      const r = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(v.data) });
      const d = await r.json();
      if (d.ok) { id = d.id; result = d.result; } else setMsg({ kind: "err", text: d.error });
    } catch { setMsg({ kind: "err", text: "Couldn't create a share link, but your numbers are below." }); }
    setReport({ result, lines: v.data.lines, id });
    setCalc(false);
    setTimeout(() => document.getElementById("report-h")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function copy(url: string) {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* user can copy manually */ }
  }

  const field = (i: number, k: "requestsPerMonth" | "inputTokens" | "outputTokens" | "prefixShare" | "batchShare", label: string, pct = false, hint?: string) => {
    const l = lines[i], inf = l.inferred?.includes(k), v = l[k];
    return (<div><label htmlFor={`${k}${i}`}>{label} {inf && <span className="badge">inferred</span>}</label>
      <input id={`${k}${i}`} type="number" inputMode="numeric" min={pct ? 0 : 1} max={pct ? 100 : undefined} className={inf ? "inf" : ""}
        value={pct ? Math.round(v * 100) : v} aria-describedby={hint ? `${k}${i}-h` : undefined}
        onChange={(e) => edit(i, { [k]: pct ? Math.min(1, Math.max(0, +e.target.value / 100)) : Math.max(0, Math.round(+e.target.value)) }, k)} />
      {hint && <div id={`${k}${i}-h`} className="hint">{hint}</div>}</div>);
  };
  const shareUrl = report?.id ? `${window.location.origin}/r/${report.id}` : null;

  return (<>
    <section className="card" aria-labelledby="ai">
      <h2 id="ai" style={{ marginTop: 0 }}>Describe your workload</h2>
      <label htmlFor="desc">In plain English (max 1,500 characters). Optional: you can fill in the form directly.</label>
      <textarea id="desc" rows={3} maxLength={1500} value={text} onChange={(e) => setText(e.target.value)}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets." />
      <p><button onClick={intake} disabled={busy || text.trim().length < 10}>{busy ? "Reading…" : "Fill the form for me"}</button></p>
      {msg && <p role={msg.kind === "err" ? "alert" : "status"} className={msg.kind === "err" ? "err" : "note"}>{msg.text}</p>}
    </section>

    <h2>Your workload</h2>
    {lines.map((l, i) => (<fieldset key={i} className="card"><legend>{l.label || "Line"}</legend><div className="grid">
      <div><label htmlFor={`label${i}`}>Name</label><input id={`label${i}`} value={l.label} maxLength={80} onChange={(e) => edit(i, { label: e.target.value })} /></div>
      <div><label htmlFor={`model${i}`}>Current model {l.inferred?.includes("modelId") && <span className="badge">inferred</span>}</label>
        <select id={`model${i}`} className={l.inferred?.includes("modelId") ? "inf" : ""} value={l.modelId} onChange={(e) => edit(i, { modelId: e.target.value }, "modelId")}>
          {(Object.keys(PROVIDER_LABEL) as (keyof typeof PROVIDER_LABEL)[]).map((p) => (
            <optgroup key={p} label={PROVIDER_LABEL[p]}>{MODELS.filter((m) => m.provider === p).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</optgroup>))}</select></div>
      {field(i, "requestsPerMonth", "Requests / month")}{field(i, "inputTokens", "Avg input tokens")}{field(i, "outputTokens", "Avg output tokens")}
      <div><label htmlFor={`task${i}`}>Task {l.inferred?.includes("task") && <span className="badge">inferred</span>}</label>
        <select id={`task${i}`} className={l.inferred?.includes("task") ? "inf" : ""} value={l.task} onChange={(e) => edit(i, { task: e.target.value as Task }, "task")}>{TASKS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
      <div><label htmlFor={`q${i}`}>Quality needed {l.inferred?.includes("quality") && <span className="badge">inferred</span>}</label>
        <select id={`q${i}`} className={l.inferred?.includes("quality") ? "inf" : ""} value={l.quality} onChange={(e) => edit(i, { quality: e.target.value as Quality }, "quality")}>
          {QUALITY.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
      {field(i, "prefixShare", "Repeated prefix (%)", true, "System prompt / shared context")}{field(i, "batchShare", "Can wait 24h (%)", true, "Eligible for batch pricing")}
    </div>{lines.length > 1 && <p><button className="ghost" onClick={() => setLines(lines.filter((_, j) => j !== i))}>Remove “{l.label || "line"}”</button></p>}</fieldset>))}
    <div className="actions">
      {lines.length < 10 && <button className="ghost" onClick={() => setLines([...lines, blank()])}>+ Add line</button>}
      <button onClick={calculate} disabled={calc}>{calc ? "Calculating…" : "Calculate savings"}</button>
    </div>

    {report && (<>
      {shareUrl && <div className="card share"><div><strong>Share this report</strong><div className="sub small">Public link; your email is never included.</div></div>
        <input readOnly aria-label="Public report link" value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
        <button className="ghost" onClick={() => copy(shareUrl)}>{copied ? "Copied" : "Copy link"}</button></div>}
      <ReportView result={report.result} lines={report.lines} pricedAt={PRICES_AS_OF}
        cta={report.id ? <LeadForm reportId={report.id} verdict={report.result.verdict} bookingUrl={BOOKING} /> : null} />
    </>)}
  </>);
}
