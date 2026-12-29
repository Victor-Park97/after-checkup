import type { ReactNode } from "react";
import type { LinkAs } from "../link-as";
import { Icon } from "../icon/icon";

const TEXT = {
  body: "text-body",
  strong: "text-body font-bold",
  caption: "text-caption text-text-sub",
  label: "text-caption font-medium text-text-sub",
};

export type TextProps = {
  variant?: keyof typeof TEXT;
  as?: "p" | "span" | "div" | "strong";
  children: ReactNode;
};

export function Text({ variant = "body", as: Tag = "p", children }: TextProps) {
  return <Tag className={TEXT[variant]}>{children}</Tag>;
}

const HEADING = {
  hero: "text-title font-bold tracking-tight lg:text-display",
  title: "text-title font-bold tracking-tight",
  section: "text-section font-bold tracking-tight",
  item: "text-body font-bold",
};

/** 화면에서 가장 중요한 수치 하나에만 쓴다. */
export function Metric({ value, unit }: { value: string; unit?: string }) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className="text-metric font-bold tracking-tight tabular-nums">{value}</span>
      {unit && <span className="text-section font-medium text-text-sub">{unit}</span>}
    </span>
  );
}

export type HeadingProps = {
  level: 1 | 2 | 3;
  variant?: keyof typeof HEADING;
  id?: string;
  children: ReactNode;
};

export function Heading({ level, variant, id, children }: HeadingProps) {
  const Tag = `h${level}` as const;
  const look = variant ?? ({ 1: "title", 2: "section", 3: "item" } as const)[level];
  return (
    <Tag id={id} tabIndex={level === 1 ? -1 : undefined} className={HEADING[look]}>
      {children}
    </Tag>
  );
}

export type TextLinkProps = LinkAs & { external?: boolean; children: ReactNode };

/** 문장 안에 넣는 링크. 따로 놓는 링크는 `ButtonLink`나 `BackLink`를 쓴다. */
export function TextLink({ href, as: Tag = "a", external, children }: TextLinkProps) {
  return (
    <Tag
      href={href}
      {...(external && { target: "_blank", rel: "noreferrer" })}
      className="rounded-small font-medium text-primary underline decoration-1 underline-offset-4 transition-colors hover:text-primary-hover"
    >
      {children}
      {external && (
        <>
          <Icon name="external" size="small" inline />
          <span className="sr-only"> (새 창)</span>
        </>
      )}
    </Tag>
  );
}

export function BackLink({ href, as: Tag = "a", children }: LinkAs & { children: ReactNode }) {
  return (
    <Tag
      href={href}
      className="-ml-1 inline-flex min-h-touch items-center gap-1 self-start rounded-small pr-2 font-medium text-text-sub transition-colors hover:text-text"
    >
      <Icon name="back" />
      {children}
    </Tag>
  );
}
