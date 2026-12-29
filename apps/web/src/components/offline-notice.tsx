"use client";

import { Notice } from "@bodylog/ui";
import { useOffline } from "next/offline";

export function OfflineNotice() {
  return useOffline() ? (
    <div className="pointer-events-none fixed inset-x-0 top-header z-20 mx-auto max-w-read px-5 md:px-8">
      <div className="rounded-control shadow-float">
        <Notice live>인터넷 연결을 확인해 주세요</Notice>
      </div>
    </div>
  ) : null;
}
