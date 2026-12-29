import { StatusBadge } from "../status-badge/status-badge";
import type { Status } from "../status-badge/status";

export type HistoryRow = { year: number; value: string | null; status?: Status };

export function HistoryTable({ caption, rows }: { caption: string; rows: HistoryRow[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <caption className="sr-only">{caption}</caption>
        <thead className="text-caption text-text-sub">
          <tr className="border-b border-border">
            {["연도", "결과", "상태"].map((name) => (
              <th key={name} scope="col" className="py-2 pr-3 font-normal last:pr-0">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ year, value, status }) => (
            <tr key={year} className="border-b border-border last:border-0">
              <th scope="row" className="py-2 pr-3 font-normal tabular-nums">
                {year}
              </th>
              <td className={`py-2 pr-3 ${value === null ? "text-text-sub" : ""}`}>{value ?? "기록 없음"}</td>
              <td className="py-2">{status && <StatusBadge status={status} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
