import type { ReactNode } from "react";
import { Icon } from "../icon/icon";

export function Disclosure({ summary, open, children }: { summary: string; open?: boolean; children: ReactNode }) {
  return (
    <details open={open} className="group rounded-card bg-surface">
      <summary className="flex min-h-control cursor-pointer list-none items-center justify-between gap-3 rounded-card px-5 py-4 font-bold transition-colors hover:text-primary">
        {summary}
        <span className="text-text-sub transition-transform group-open:rotate-180">
          <Icon name="down" />
        </span>
      </summary>
      <div className="px-5 pb-3">{children}</div>
    </details>
  );
}
