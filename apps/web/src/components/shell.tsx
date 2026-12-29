import { AppShell } from "@bodylog/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { MENU } from "./menu";

type Props = {
  current?: string;
  account?: ReactNode;
  wide?: boolean;
  tint?: boolean;
  /** 가상 인물의 결과가 나오는 화면(S2-1). */
  virtual?: boolean;
  footer?: string;
  children: ReactNode;
};

export function Shell({ virtual, footer = `${virtual ? "가상 데이터이며 " : ""}의료진의 진단을 대신하지 않아요`, ...props }: Props) {
  return <AppShell as={Link} brand={{ href: "/", label: "바디로그" }} menu={MENU} footer={footer} {...props} />;
}
