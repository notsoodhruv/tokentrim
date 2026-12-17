import type { ReactNode } from "react";
import { getModel } from "@/engine/models";
import { LEVER_ORDER, ROUTE_EASY_SHARE } from "@/engine/engine";
import type { WorkloadLine, WorkloadResult } from "@/engine/types";
import { LEVER_HELP, LEVER_LABEL, TIER_LABEL, usd } from "@/lib/format";
import { LeverChart } from "./LeverChart";

const REPO = process.env.NEXT_PUBLIC_REPO_URL;

/** Pure presentational report: used by the live calculator and the public /r/[id] page (no PII ever reaches it). */
export function ReportView({ result, lines, pricedAt, cta }: { result: WorkloadResult; lines: WorkloadLine[]; pricedAt: string; cta?: ReactNode }) {
  const { verdict } = result;
  return (
    <section aria-labelledby="report-h" className="report">
      <h2 id="report-h">Your report</h2>
      <div className="stats">
        <div className="card stat"><div className="sub">Current monthly spend</div><div className="big">{usd(result.currentMonthly)}</div></div>
        <div className="card stat"><div className="sub">Optimised monthly spend</div><div className="big">{usd(result.optimisedMonthly)}</div></div>
        <div className="card stat hero"><div className="sub">Potential annual savings</div><div className="big sav">{usd(Math.max(0, result.annualSavings))}</div>
          <div className="sub">{usd(Math.max(0, result.monthlySavings))} per month</div></div>
      </div>
      {verdict === "marginal" && (
        <p className="card note" role="note"><strong>Honest answer: you&rsquo;re already efficient.</strong> Under $50/month is left to gain, so don&rsquo;t re-architect for it. We won&rsquo;t invent savings.</p>
      )}
      {verdict === "meterline" && (
        <p className="card note accent" role="note"><strong>That&rsquo;s {usd(result.monthlySavings)} a month on the table.</strong> Meterline&rsquo;s committed capacity and routing gateway are built to capture the rest of it.</p>
      )}
      {cta}

      <h3>Where the savings come from</h3>
      <div className="card"><LeverChart levers={result.levers} />
        <p className="sub small">Levers are applied in this order: {LEVER_ORDER.map((k) => LEVER_LABEL[k]).join(" → ")}. Each one is measured on top of the previous, so nothing is double-counted:
          caching and batch are valued on the model you end up on, not the one you replace. Routing assumes {Math.round(ROUTE_EASY_SHARE * 100)}% of requests are easy (an assumption, not a measurement).</p>
        <dl className="small sub lever-help">{LEVER_ORDER.map((k) => (<div key={k}><dt>{LEVER_LABEL[k]}</dt><dd>{LEVER_HELP[k]}</dd></div>))}</dl>
      </div>

      <h3>Line by line</h3>
      {result.lines.map((r, i) => {
        const l = lines[i];
        const saved = r.currentCost - r.optimisedCost;
        return (
          <article className="card line" key={`${r.label}-${i}`}>
            <header className="line-h">
              <strong>{r.label}</strong>
              <span className="sub small">{l ? `${l.requestsPerMonth.toLocaleString("en-US")} req/mo · ${l.inputTokens.toLocaleString("en-US")} in / ${l.outputTokens.toLocaleString("en-US")} out tokens · ${l.task} · ${l.quality === "frontier" ? "must stay frontier" : l.quality === "good" ? "good enough" : "cheapest that works"}` : ""}</span>
            </header>
            <p className="move">
              <span>{getModel(r.currentModelId).name} <b>{usd(r.currentCost)}</b></span>
              <span aria-hidden="true"> → </span><span className="sr-only"> becomes </span>
              <span>{r.finalMix.map((c) => `${Math.round(c.share * 100)}% ${getModel(c.modelId).name}`).join(" + ")} <b>{usd(r.optimisedCost)}</b></span>
            </p>
            <p className="sav"><strong>Saves {usd(Math.max(0, saved))}/mo</strong></p>
            <p className="sub">{r.reason}</p>
            <table className="top3">
              <caption>Top 3 options, priced with caching and batching (before the committed discount)</caption>
              <thead><tr><th scope="col">Model</th><th scope="col">Quality</th><th scope="col">Monthly</th><th scope="col">Trade-off</th></tr></thead>
              <tbody>{r.top3.map((o) => (
                <tr key={o.modelId}><th scope="row">{getModel(o.modelId).name}</th><td>{TIER_LABEL[o.tier]}</td><td>{usd(o.monthlyCost)}</td><td className="sub">{o.tradeoff}</td></tr>))}</tbody>
            </table>
          </article>
        );
      })}
      <p className="sub small">Prices: official provider list prices, checked {pricedAt}. Estimates only; validate any model change on your own evals. Sources and assumptions: PRICING_SOURCES.md and MODEL_TIERS.md in the repo{REPO ? <> (<a href={REPO}>GitHub</a>)</> : null}.</p>
    </section>
  );
}
