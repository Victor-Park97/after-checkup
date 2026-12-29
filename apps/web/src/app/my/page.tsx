import type { Metadata } from "next";
import { MyPage } from "@/features/my/my-page";

export const metadata: Metadata = { title: "내 결과 | 바디로그", robots: { index: false } };

export default function Page() {
  return <MyPage />;
}
