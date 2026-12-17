import { ImageResponse } from "next/og";
import { getReport } from "@/lib/db";
import { usd } from "@/lib/format";

export const alt = "TokenTrim LLM savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-dynamic";

/** Dynamic share card: the savings number is the whole point, so it is huge and readable at thumbnail size. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = await getReport(id);
  const annual = r ? Math.max(0, r.result.annualSavings) : 0;
  return new ImageResponse((
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64,
      background: "linear-gradient(135deg,#0b1020 0%,#141b30 100%)", color: "#eef1f8", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", fontSize: 34, color: "#3ddc97", fontWeight: 700 }}>TokenTrim</div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 40, color: "#a9b3cc" }}>{r ? "Potential LLM savings" : "Find the cheaper model that does the same job"}</div>
        {r && <div style={{ display: "flex", fontSize: 168, fontWeight: 800, color: "#3ddc97", lineHeight: 1.05 }}>{usd(annual)}<span style={{ fontSize: 52, color: "#a9b3cc", marginLeft: 20, alignSelf: "flex-end", paddingBottom: 24 }}>/ year</span></div>}
        {r && <div style={{ display: "flex", fontSize: 38, color: "#eef1f8", marginTop: 8 }}>{usd(r.result.currentMonthly)}/mo  to  {usd(r.result.optimisedMonthly)}/mo</div>}
      </div>
      <div style={{ display: "flex", fontSize: 30, color: "#a9b3cc" }}>Free LLM cost optimizer · see yours in 2 minutes</div>
    </div>), size);
}
