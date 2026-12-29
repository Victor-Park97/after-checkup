import type { ReactNode } from "react";
import { Heading } from "../text/text";

const GAP = { tight: "gap-1", item: "gap-3", section: "gap-8" };

export function Stack({ gap = "item", children }: { gap?: keyof typeof GAP; children: ReactNode }) {
  return <div className={`flex min-w-0 flex-col ${GAP[gap]}`}>{children}</div>;
}

/** 옆으로 놓고, 자리가 모자라면 다음 줄로 넘긴다. */
export function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

/** 768px부터 옆으로 놓는다. */
export function Grid({ columns = 2, children }: { columns?: 2 | 3; children: ReactNode }) {
  return <div className={`grid gap-3 ${columns === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>{children}</div>;
}

const COLUMNS = { main: "lg:grid-cols-[1.6fr_1fr]", side: "lg:grid-cols-[1fr_1.6fr]", even: "lg:grid-cols-2" };

const STICKY = "lg:tall:sticky lg:tall:top-header";

/** 1024px부터 두 칸이다. `sticky`로 고른 칸은 화면을 내려도 따라온다. */
export function Columns({ ratio = "main", sticky, left, right }: { ratio?: keyof typeof COLUMNS; sticky?: "left" | "right"; left: ReactNode; right: ReactNode }) {
  return (
    <div className={`grid items-start gap-8 lg:gap-10 ${COLUMNS[ratio]}`}>
      <div className={`flex min-w-0 flex-col gap-8 ${sticky === "left" ? STICKY : ""}`}>{left}</div>
      <div className={`flex min-w-0 flex-col gap-8 ${sticky === "right" ? STICKY : ""}`}>{right}</div>
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <Heading level={2}>{title}</Heading>
      {children}
    </section>
  );
}
