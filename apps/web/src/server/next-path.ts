const ALLOWED = /^\/results(\/|$)|^\/guide\/cost$|^\/hospitals$/;

/** 로그인한 뒤 돌아갈 주소. 이 서비스의 정해 둔 화면이 아니면 null이다(S3-16). */
export function safeNext(next: unknown): string | null {
  // 브라우저는 "\"를 "/"로 읽고 탭과 줄바꿈을 지우므로 "/\evil.com"도 다른 사이트가 된다.
  if (typeof next !== "string" || /[\u0000-\u001f\\]/.test(next) || !next.startsWith("/") || next.startsWith("//")) return null;
  const url = new URL(next, "https://inside.invalid");
  return ALLOWED.test(url.pathname) ? url.pathname + url.search : null;
}

export function withNext(path: string, next: string | null, reason?: string): string {
  const query = new URLSearchParams({ ...(reason && { reason }), ...(next && { next }) });
  return query.size ? `${path}?${query}` : path;
}
