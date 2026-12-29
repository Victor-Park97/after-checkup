import type { ElementType, ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";

export type InfoRowProps = { icon: IconName; title: string; children?: ReactNode; href?: string; as?: ElementType; external?: boolean };

/** 아이콘, 제목, 설명 한 줄. `CardList` 안에 넣는다. */
export function InfoRow({ icon, title, children, href, as: Tag = "a", external }: InfoRowProps) {
  const body = (
    <>
      <span className="flex size-touch shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
        <Icon name={icon} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-bold">{title}</span>
        {children && <span className="text-caption text-text-sub">{children}</span>}
      </span>
      {href && (
        <span className="text-border-input">
          <Icon name={external ? "external" : "next"} />
          {external && <span className="sr-only">새 창</span>}
        </span>
      )}
    </>
  );
  const box = "flex items-center gap-4 py-4";
  return href ? (
    <Tag href={href} {...(external && { target: "_blank", rel: "noreferrer" })} className={`${box} rounded-small transition-colors hover:text-primary`}>
      {body}
    </Tag>
  ) : (
    <div className={box}>{body}</div>
  );
}
