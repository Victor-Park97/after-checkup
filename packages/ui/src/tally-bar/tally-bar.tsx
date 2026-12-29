import { SOLID, type Tone } from "../status-badge/status";

export type Tally = { label: string; count: number; tone: Tone };

/** 전체 가운데 몇 개인지를 숫자와 길이로 함께 보여 준다. 0개인 것은 뺀다. */
export function TallyBar({ items }: { items: Tally[] }) {
  const shown = items.filter((it) => it.count > 0);
  return (
    <div className="flex flex-col gap-3">
      <div aria-hidden="true" className="flex h-2 gap-1">
        {shown.map((it) => (
          <span key={it.label} className={`rounded-full ${SOLID[it.tone]}`} style={{ flexGrow: it.count, flexBasis: "0.5rem" }} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {shown.map((it) => (
          <li key={it.label} className="flex flex-col">
            <span className="flex items-center gap-2 text-caption text-text-sub">
              <span aria-hidden="true" className={`size-2 rounded-full ${SOLID[it.tone]}`} />
              {it.label}
            </span>
            <span className="text-section font-bold tabular-nums">{it.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
