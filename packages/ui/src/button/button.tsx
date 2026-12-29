import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";
import type { LinkAs } from "../link-as";

const VARIANT = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover",
  secondary: "bg-text/7 text-text hover:bg-text/12",
  quiet: "bg-transparent text-text-sub hover:bg-neutral-soft hover:text-text",
};
const SIZE = {
  medium: "min-h-control rounded-control px-5 py-3 text-body font-bold",
  small: "min-h-touch min-w-touch rounded-small px-3 py-2 text-caption font-medium",
};

type Look = {
  variant?: keyof typeof VARIANT;
  size?: keyof typeof SIZE;
  full?: boolean;
  icon?: IconName;
  children: ReactNode;
};

const look = ({ variant = "primary", size = "medium", full }: Look) =>
  `inline-flex items-center justify-center gap-2 text-center transition-transform active:scale-[0.98] ${VARIANT[variant]} ${SIZE[size]} ${full ? "w-full" : ""}`;

export type ButtonProps = Look & { loading?: boolean } & Omit<ComponentPropsWithRef<"button">, "className" | "style" | "children">;

export function Button({ variant, size, full, icon, loading, children, onClick, type = "button", ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      // disabled로 막으면 초점이 사라지므로, 처리 중에는 누름만 무시한다.
      type={loading ? "button" : type}
      onClick={loading ? undefined : onClick}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      className={`${look({ variant, size, full, children })} cursor-pointer disabled:cursor-not-allowed disabled:bg-neutral-soft disabled:text-text-sub aria-disabled:cursor-progress`}
    >
      {loading ? (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        icon && <Icon name={icon} />
      )}
      {children}
    </button>
  );
}

export type ButtonLinkProps = Look & LinkAs & { external?: boolean };

export function ButtonLink({ variant, size, full, icon, href, as: Tag = "a", external, children }: ButtonLinkProps) {
  return (
    <Tag href={href} {...(external && { target: "_blank", rel: "noreferrer" })} className={look({ variant, size, full, children })}>
      {icon && <Icon name={icon} />}
      {children}
      {external && (
        <>
          <Icon name="external" size="small" />
          <span className="sr-only">(새 창)</span>
        </>
      )}
    </Tag>
  );
}
