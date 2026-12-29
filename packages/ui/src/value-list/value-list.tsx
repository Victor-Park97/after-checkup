import type { ElementType } from "react";
import { Icon } from "../icon/icon";

export type ValueItem = { name: string; value: string; href?: string };

const ROW = "flex min-h-touch items-center justify-between gap-4 py-3";

export function ValueList({ items, as: Tag = "a" }: { items: ValueItem[]; as?: ElementType }) {
  return (
    <ul className="divide-y divide-border">
      {items.map(({ name, value, href }) => {
        const body = (
          <>
            <span>{name}</span>
            <span className="flex items-center gap-1 text-right font-medium">
              {value}
              {href && <Icon name="next" size="small" />}
            </span>
          </>
        );
        return (
          <li key={name}>
            {href ? (
              <Tag href={href} className={`${ROW} rounded-small transition-colors hover:text-primary`}>
                {body}
              </Tag>
            ) : (
              <div className={ROW}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
