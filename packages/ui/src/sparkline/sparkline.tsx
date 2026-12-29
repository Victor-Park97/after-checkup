import { INK, STATUS, type Status } from "../status-badge/status";

const W = 72;
const H = 28;
const PAD = 5;

/** 오르내림만 보여 준다. 값은 상세의 `TrendChart`와 `HistoryTable`에 있다. */
export function Sparkline({ values, status }: { values: number[]; status?: Status }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const dots = values.map((v, i) => [
    PAD + (i / Math.max(1, values.length - 1)) * (W - PAD * 2),
    max === min ? H / 2 : H - PAD - ((v - min) / (max - min)) * (H - PAD * 2),
  ]);
  const [x, y] = dots[dots.length - 1];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true" className={`mb-1 shrink-0 ${status ? INK[STATUS[status].tone] : "text-text-sub"}`}>
      <polyline points={dots.map((d) => d.join(",")).join(" ")} fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-border-input" />
      <circle cx={x} cy={y} r="4" fill="currentColor" />
    </svg>
  );
}
