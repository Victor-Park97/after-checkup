import { AppShell } from "@bodylog/ui";
import Link from "next/link";
import type { ReactNode } from "react";
import { MENU } from "./menu";

type Props = { current?: string; account?: ReactNode; wide?: boolean; tint?: boolean; children: ReactNode };

export function Shell(props: Props) {
  return <AppShell as={Link} brand={{ href: "/", label: "바디로그" }} menu={MENU} footer="가상 데이터이며 의료진의 진단을 대신하지 않아요" {...props} />;
}
