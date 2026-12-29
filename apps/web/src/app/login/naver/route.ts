import type { NextRequest } from "next/server";
import { authorizeUrl } from "@/server/naver";
import { safeNext, withNext } from "@/server/next-path";
import { cookieOptions, goTo } from "@/server/session";
import { STATE_COOKIE, STATE_MS, sealState } from "@/server/token";

export async function GET(request: NextRequest) {
  const next = safeNext(request.nextUrl.searchParams.get("next"));
  const state = crypto.randomUUID();
  const url = authorizeUrl(request.nextUrl.origin, state);
  if (!url) return goTo(request, withNext("/login", next, "failed"));
  const response = goTo(request, url);
  response.cookies.set(STATE_COOKIE, await sealState({ state, next }), cookieOptions(request, STATE_MS / 1000, "/login/naver"));
  return response;
}
