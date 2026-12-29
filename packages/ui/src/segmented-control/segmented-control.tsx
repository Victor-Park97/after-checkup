import type { ElementType } from "react";

const BOX = "inline-flex max-w-full flex-wrap gap-1 self-start rounded-full bg-surface p-1";
const item = (on: boolean) =>
  `inline-flex min-h-touch min-w-touch items-center justify-center rounded-full px-4 transition-colors ${
    on ? "bg-text font-bold text-surface" : "text-text-sub hover:text-text"
  }`;

export type SegmentedLinksProps = {
  label: string;
  items: { label: string; href: string }[];
  current?: string;
  as?: ElementType;
};

/** 주소가 바뀌는 선택(연도)에 쓴다. */
export function SegmentedLinks({ label, items, current, as: Tag = "a" }: SegmentedLinksProps) {
  return (
    <nav aria-label={label} className={BOX}>
      {items.map((it) => (
        <Tag key={it.label} href={it.href} aria-current={it.label === current ? "page" : undefined} className={item(it.label === current)}>
          {it.label}
        </Tag>
      ))}
    </nav>
  );
}

export type SegmentedButtonsProps<T extends string> = {
  label: string;
  items: { label: string; value: T }[];
  value: T;
  onChange: (value: T) => void;
};

/** 주소가 그대로인 선택(목록과 지도)에 쓴다. */
export function SegmentedButtons<T extends string>({ label, items, value, onChange }: SegmentedButtonsProps<T>) {
  return (
    <div role="group" aria-label={label} className={BOX}>
      {items.map((it) => (
        <button key={it.value} type="button" aria-pressed={it.value === value} onClick={() => onChange(it.value)} className={`${item(it.value === value)} cursor-pointer`}>
          {it.label}
        </button>
      ))}
    </div>
  );
}
