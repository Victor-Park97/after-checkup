"use client";

import { useEffect } from "react";

/** 다른 탭에서 나가거나 사람이 바뀌었으면 화면을 새로 받는다(S3-18, S3-20). 확인에 실패하면 보던 화면을 둔다. */
export function SessionWatch({ id }: { id: string }) {
  useEffect(() => {
    const check = async () => {
      if (document.visibilityState !== "visible") return;
      const now = await fetch("/session", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (now && now.id !== id) location.reload();
    };
    // 브라우저가 보관한 화면으로 돌아오면 effect가 다시 돌지 않아 pageshow를 함께 본다.
    addEventListener("pageshow", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      removeEventListener("pageshow", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [id]);
  return null;
}
