import type { Metadata } from "next";
import { OfflineNotice } from "@/components/offline-notice";
import "./globals.css";

export const metadata: Metadata = {
  title: "바디로그",
  description: "건강검진 결과를 읽고 다음에 할 일을 확인하는 서비스",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // 내 결과 화면이 그리기 전에 data-saved를 붙일 수 있다.
    <html lang="ko" suppressHydrationWarning>
      <body>
        {children}
        <OfflineNotice />
      </body>
    </html>
  );
}
