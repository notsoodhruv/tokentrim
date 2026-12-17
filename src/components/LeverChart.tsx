import { LEVER_ORDER } from "@/engine/engine";
import type { LeverName } from "@/engine/types";
import { LEVER_LABEL, usd } from "@/lib/format";

/** Accessible horizontal bar chart (plain HTML/CSS: zero JS, zero chart-library weight, prints and screenshots well). */
export function LeverChart({ levers }: { levers: Record<LeverName, number> }) {
  const max = Math.max(1, ...LEVER_ORDER.map((k) => levers[k]));
  return (
    <ul className="levers" aria-label="Monthly savings by lever">
      {LEVER_ORDER.map((k) => {
        const v = Math.max(0, levers[k]);
        return (
          <li key={k}>
            <div className="lever-row"><span>{LEVER_LABEL[k]}</span><strong>{usd(v)}/mo</strong></div>
            <div className="track" aria-hidden="true"><div className="bar" style={{ width: `${(v / max) * 100}%` }} /></div>
          </li>
        );
      })}
    </ul>
  );
}
