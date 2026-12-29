import { useId } from "react";
import { FRAME, xOf, yOf } from "./scale";

export type Series = { name: string; values: (number | null)[] };
export type TrendChartProps = { label: string; years: number[]; series: Series[] };

const DASH = [undefined, "6 4"];

/** 같은 내용의 `HistoryTable`과 함께 쓴다(S5-12). 값이 두 개인 검사까지 그린다. */
export function TrendChart({ label, years, series }: TrendChartProps) {
  const shade = useId();
  const floor = FRAME.height - 32;
  const all = series.flatMap((s) => s.values).filter((v) => v !== null);
  return (
    <figure className="mx-auto flex w-full max-w-chart flex-col gap-2">
      <svg viewBox={`0 0 ${FRAME.width} ${FRAME.height}`} role="img" aria-label={`${label}. 아래 표에 같은 값이 있어요`} className="w-full">
        <defs>
          <linearGradient id={shade} x1="0" x2="0" y1="0" y2="1" className="text-primary">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.18" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="8" x2={FRAME.width - 8} y1={FRAME.height - 32} y2={FRAME.height - 32} className="stroke-border" />
        {series.map((s, i) => {
          const dots = years.flatMap((year, k) => {
            const value = s.values[k];
            return value === null ? [] : [{ year, value, x: xOf(year, years), y: yOf(value, all) }];
          });
          const below = i > 0;
          return (
            <g key={s.name}>
              {i === 0 && dots.length > 1 && (
                <polygon points={[...dots.map((d) => `${d.x},${d.y}`), `${dots[dots.length - 1].x},${floor}`, `${dots[0].x},${floor}`].join(" ")} fill={`url(#${shade})`} />
              )}
              <polyline
                points={dots.map((d) => `${d.x},${d.y}`).join(" ")}
                fill="none"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={DASH[i]}
                className="stroke-primary"
              />
              {dots.map((d, k) => (
                <g key={d.year}>
                  <circle cx={d.x} cy={d.y} r={k === dots.length - 1 ? 6 : 4} strokeWidth="2.5" className={k === dots.length - 1 ? "fill-primary stroke-surface" : "fill-surface stroke-primary"} />
                  <text x={d.x} y={d.y + (below ? 20 : -12)} textAnchor="middle" fontSize="13" className="fill-text font-bold">
                    {d.value}
                  </text>
                </g>
              ))}
            </g>
          );
        })}
        {years.map((year, k) => (
          <text key={year} x={xOf(year, years)} y={FRAME.height - 14} textAnchor="middle" fontSize="12" className="fill-text-sub">
            {year}
            {series.every((s) => s.values[k] === null) && (
              <tspan x={xOf(year, years)} dy="12" fontSize="10">
                기록 없음
              </tspan>
            )}
          </text>
        ))}
      </svg>
      {series.length > 1 && (
        <figcaption className="flex flex-wrap gap-4 text-caption text-text-sub">
          {series.map((s, i) => (
            <span key={s.name} className="inline-flex items-center gap-2">
              <svg viewBox="0 0 24 4" aria-hidden="true" className="h-1 w-6">
                <line x1="0" x2="24" y1="2" y2="2" strokeWidth="2" strokeDasharray={DASH[i]} className="stroke-primary" />
              </svg>
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}
