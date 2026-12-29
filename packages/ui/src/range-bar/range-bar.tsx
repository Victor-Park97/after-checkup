import { SOFT, SOLID, STATUS, type Status } from "../status-badge/status";
import { placeInRange, type Range } from "./position";

export type Band = Range & { status: Status; label?: string; range?: string };

export type RangeBarProps = {
  bands: Band[];
  /** 판정한 쪽에서 정한 구간의 순서. 경계값을 화면이 다시 판정하지 않는다. */
  current: number;
  value: number;
};

export function RangeBar({ bands, current, value }: RangeBarProps) {
  const left = ((current + placeInRange(bands, current, value)) / bands.length) * 100;
  const columns = { gridTemplateColumns: `repeat(${bands.length}, minmax(0, 1fr))` };
  return (
    <div className="flex flex-col gap-3 pt-2">
      <div aria-hidden="true" className="relative grid h-3 gap-1" style={columns}>
        {bands.map((band, i) => (
          <span key={i} className={`rounded-full ${(i === current ? SOLID : SOFT)[STATUS[band.status].tone]}`} />
        ))}
        <span className="absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface p-1 shadow-float" style={{ left: `${left}%` }}>
          <span className={`block size-full rounded-full ${SOLID[STATUS[bands[current].status].tone]}`} />
        </span>
      </div>
      <ol className="grid gap-1" style={columns}>
        {bands.map((band, i) => (
          <li key={i} aria-current={i === current || undefined} className={`flex flex-col text-center text-caption ${i === current ? "font-bold" : "text-text-sub"}`}>
            {band.label ?? STATUS[band.status].label}
            {band.range && <span className="font-normal text-text-sub">{band.range}</span>}
          </li>
        ))}
      </ol>
    </div>
  );
}
