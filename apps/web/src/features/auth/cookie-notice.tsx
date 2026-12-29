"use client";

import { Notice } from "@bodylog/ui";
import { useSyncExternalStore } from "react";

const never = () => () => {};

export function CookieNotice() {
  const blocked = useSyncExternalStore(never, () => !navigator.cookieEnabled, () => false);
  return blocked ? <Notice tone="danger">쿠키를 사용할 수 없어 로그인할 수 없어요</Notice> : null;
}
