import type { ReactNode } from "react";
import { Icon, type IconName } from "../icon/icon";

const TONE: Record<string, { box: string; icon: IconName }> = {
  plain: { box: "bg-neutral-soft text-text", icon: "info" },
  info: { box: "bg-primary-soft text-primary-hover", icon: "info" },
  caution: { box: "bg-caution-soft text-caution", icon: "alert" },
  danger: { box: "bg-danger-soft text-danger", icon: "alert" },
};

export type NoticeProps = {
  tone?: "plain" | "info" | "caution" | "danger";
  /** 화면을 연 뒤에 생긴 알림이면 켠다. 처음부터 있는 안내에는 켜지 않는다. */
  live?: boolean;
  action?: ReactNode;
  children: ReactNode;
};

export function Notice({ tone = "plain", live, action, children }: NoticeProps) {
  const { box, icon } = TONE[tone];
  return (
    <div role={live ? (tone === "danger" ? "alert" : "status") : undefined} className={`flex flex-col gap-3 rounded-control p-4 ${box}`}>
      <div className="flex items-start gap-2">
        <span className="flex h-6 items-center">
          <Icon name={icon} />
        </span>
        <div className="min-w-0">{children}</div>
      </div>
      {action}
    </div>
  );
}
