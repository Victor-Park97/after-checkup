import type { ElementType } from "react";
import { Icon } from "../icon/icon";
import { Sparkline } from "../sparkline/sparkline";
import { StatusBadge } from "../status-badge/status-badge";
import type { Status } from "../status-badge/status";

export type ResultRowProps = {
  name: string;
  value: string;
  unit?: string;
  detail?: string;
  status?: Status;
  change?: string;
  todo?: string;
  /** 연도순 수치. 두 번 이상일 때만 넘긴다. */
  trend?: number[];
  href?: string;
  as?: ElementType;
};

// 휴대폰은 위아래로 쌓고, 넓은 화면은 표처럼 줄을 맞춘다.
const AREAS =
  "grid-cols-[minmax(0,1fr)_auto] [grid-template-areas:'name_status'_'value_trend'_'note_note'] md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_4.5rem_7rem] md:[grid-template-areas:'name_value_trend_status'_'note_value_trend_status']";

/** `CardList` 안에 넣는다. */
export function ResultRow({ name, value, unit, detail, status, change, todo, trend, href, as: Tag = "a" }: ResultRowProps) {
  // 수치는 크게, 문장으로 된 소견은 본문 크기로 쓴다.
  const big = value.length <= 8;
  const body = (
    <>
      <span className={`grid min-w-0 flex-1 items-center gap-x-4 ${AREAS}`}>
        <span className="font-medium [grid-area:name]">{name}</span>
        <span className="justify-self-end [grid-area:status] md:justify-self-start">{status && <StatusBadge status={status} />}</span>
        <span className="min-w-0 [grid-area:value]">
          <span className={`tabular-nums ${big ? "text-title font-bold tracking-tight" : "font-bold"}`}>{value}</span>
          {unit && <span className="text-caption text-text-sub"> {unit}</span>}
          {detail && <span className="block text-caption">{detail}</span>}
        </span>
        <span className="[grid-area:trend]">{trend && trend.length > 1 && <Sparkline values={trend} status={status} />}</span>
        <span className="flex flex-col gap-1 self-start text-caption [grid-area:note]">
          {change && <span className="text-text-sub">{change}</span>}
          {todo && (
            <span className="font-medium">
              <span className="sr-only">다음 할 일: </span>
              {todo}
            </span>
          )}
        </span>
      </span>
      {href && (
        <span className="text-border-input">
          <Icon name="next" />
        </span>
      )}
    </>
  );
  const box = "flex items-center gap-2 py-4";
  return href ? (
    <Tag href={href} className={`${box} rounded-small transition-colors hover:text-primary`}>
      {body}
    </Tag>
  ) : (
    <div className={box}>{body}</div>
  );
}
