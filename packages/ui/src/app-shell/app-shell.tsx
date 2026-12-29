import type { ElementType, ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";

export type MenuItem = { href: string; label: string; icon: IconName };

export type AppShellProps = {
  brand: { href: string; label: string };
  menu: MenuItem[];
  current?: string;
  /** 지금 보는 사람과 바꾸기, 끝내기 버튼. */
  account?: ReactNode;
  footer: ReactNode;
  /** 두 칸으로 나누는 화면이면 넓게 쓴다. */
  wide?: boolean;
  /** 첫 화면과 결과 요약처럼 그림이 있는 화면의 위쪽을 물들인다. */
  tint?: boolean;
  as?: ElementType;
  children: ReactNode;
};

export function AppShell({ brand, menu, current, account, footer, wide, tint, as: Tag = "a", children }: AppShellProps) {
  const at = (href: string) => (href === current ? "page" : undefined);
  return (
    <div className={`flex min-h-dvh flex-col ${tint ? "bg-linear-to-b from-primary-soft to-background to-[40rem]" : ""}`}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-20 focus:rounded-small focus:bg-surface focus:px-4 focus:py-2"
      >
        본문으로 바로가기
      </a>
      <header className={`z-10 tall:sticky tall:top-0 ${tint ? "bg-primary-soft" : "bg-background"}`}>
        <div className="mx-auto flex min-h-header max-w-page items-center gap-x-6 px-5 md:px-8">
          <Tag href={brand.href} className="inline-flex min-h-touch items-center rounded-small text-section font-bold tracking-tight">
            {brand.label}
          </Tag>
          {menu.length > 0 && (
            <nav aria-label="메뉴" className="hidden gap-2 md:flex">
              {menu.map(({ href, label }) => (
                <Tag
                  key={href}
                  href={href}
                  aria-current={at(href)}
                  className="inline-flex min-h-touch items-center rounded-full px-4 font-medium text-text-sub transition-colors hover:text-text aria-[current=page]:bg-surface aria-[current=page]:font-bold aria-[current=page]:text-text"
                >
                  {label}
                </Tag>
              ))}
            </nav>
          )}
          {account && <div className="ml-auto flex items-center">{account}</div>}
        </div>
      </header>
      <main id="main" className={`mx-auto flex w-full flex-1 flex-col gap-8 px-5 pt-4 pb-8 md:px-8 md:pt-8 ${wide ? "max-w-page" : "max-w-read"}`}>
        {children}
      </main>
      <footer className="px-5 pt-4 pb-8 text-center text-caption text-text-sub">{footer}</footer>
      {menu.length > 0 && (
        <nav aria-label="메뉴" className="z-10 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] md:hidden tall:sticky tall:bottom-0">
          <div className="mx-auto grid max-w-menu auto-cols-fr grid-flow-col gap-1 rounded-full bg-surface p-1 shadow-float">
            {menu.map(({ href, label, icon }) => (
              <Tag
                key={href}
                href={href}
                aria-current={at(href)}
                className="flex min-h-control flex-col items-center justify-center rounded-full text-caption font-medium text-text-sub transition-colors aria-[current=page]:bg-neutral-soft aria-[current=page]:font-bold aria-[current=page]:text-text"
              >
                <Icon name={icon} />
                {label}
              </Tag>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
