import type { ElementType, ReactNode } from "react";
import { BackLink, Heading, Text } from "../text/text";

export type PageHeaderProps = {
  title: ReactNode;
  back?: { href: string; label: string };
  eyebrow?: string;
  description?: string;
  /** 소개 화면에서만 쓴다. 맥북에서 크게 보인다. */
  hero?: boolean;
  as?: ElementType;
};

export function PageHeader({ title, back, eyebrow, description, hero, as }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-2">
      {back && (
        <BackLink as={as} href={back.href}>
          {back.label}
        </BackLink>
      )}
      {eyebrow && <Text variant="label">{eyebrow}</Text>}
      <Heading level={1} variant={hero ? "hero" : "title"}>{title}</Heading>
      {description && <Text>{description}</Text>}
    </header>
  );
}
