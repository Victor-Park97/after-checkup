import { Children, type ComponentPropsWithRef, type ReactNode } from "react";
import type { LinkAs } from "../link-as";

const BOX = "flex w-full flex-col gap-3 rounded-card bg-surface p-5 text-left";
const PRESS = "transition hover:shadow-float active:scale-[0.99]";

export function Card({ children }: { children: ReactNode }) {
  return <div className={BOX}>{children}</div>;
}

export function CardLink({ href, as: Tag = "a", children }: LinkAs & { children: ReactNode }) {
  return (
    <Tag href={href} className={`${BOX} ${PRESS}`}>
      {children}
    </Tag>
  );
}

export type CardButtonProps = { selected?: boolean } & Omit<ComponentPropsWithRef<"button">, "className" | "style">;

export function CardButton({ selected, type = "button", ...rest }: CardButtonProps) {
  return <button {...rest} type={type} className={`${BOX} ${PRESS} cursor-pointer ${selected ? "ring-2 ring-primary" : ""}`} />;
}

/** 여러 줄을 한 장에 묶는다. 줄마다 따로 카드를 만들지 않는다. */
export function CardList({ children }: { children: ReactNode }) {
  return (
    <ul className="rounded-card bg-surface px-5 py-1">
      {Children.toArray(children).map((child, i) => (
        <li key={i} className="border-b border-border last:border-0">
          {child}
        </li>
      ))}
    </ul>
  );
}
