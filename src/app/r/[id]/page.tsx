import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReportView } from "@/components/ReportView";
import { getReport } from "@/lib/db";
import { usd } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = await getReport(id);
  if (!r) return { title: "Report not found · TokenTrim", robots: { index: false } };
  const title = `Could save ${usd(Math.max(0, r.result.annualSavings))}/year on LLM costs · TokenTrim`;
  const description = `${usd(r.result.currentMonthly)}/mo → ${usd(r.result.optimisedMonthly)}/mo. See how, and check your own stack in 2 minutes. Free.`;
  const img = `/r/${id}/opengraph-image`;
  return { title, description, robots: { index: false, follow: true },
    openGraph: { title, description, type: "website", images: [{ url: img, width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [img] } };
}

export default async function PublicReport({ params }: Props) {
  const { id } = await params;
  const r = await getReport(id);
  if (!r) notFound();
  return (<main id="main">
    <header className="hero-h">
      <p className="eyebrow">TokenTrim · shared report</p>
      <h1>Someone could save {usd(Math.max(0, r.result.annualSavings))} a year on LLM costs.</h1>
      <p className="sub lead">Email and company details are never shown on shared reports. Only models, volumes and savings.</p>
    </header>
    <ReportView result={r.result} lines={r.lines} pricedAt={r.pricedAt}
      cta={<div className="card share"><div><strong>What would your stack save?</strong><div className="sub small">Takes about two minutes. Free, no login.</div></div>
        <Link className="btn" href="/">Check my LLM bill</Link></div>} />
  </main>);
}
