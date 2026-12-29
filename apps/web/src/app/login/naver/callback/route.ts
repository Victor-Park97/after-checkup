import type { NextRequest } from "next/server";
import { fetchProfile, pickPerson } from "@/server/naver";
import { withNext } from "@/server/next-path";
import { goTo, readSession, startSession, withSecret } from "@/server/session";
import { STATE_COOKIE, openState } from "@/server/token";

export const GET = withSecret(async (request) => {
  const query = request.nextUrl.searchParams;
  const saved = await openState(request.cookies.get(STATE_COOKIE)?.value);
  const response = await respond(request, query, saved);
  response.cookies.delete({ name: STATE_COOKIE, path: "/login/naver" });
  return response;
});

async function respond(request: NextRequest, query: URLSearchParams, saved: Awaited<ReturnType<typeof openState>>) {
  const next = saved?.next ?? null;
  if (!saved || query.get("state") !== saved.state) {
    // 끝난 로그인 주소를 새로고침한 경우다(S3-25).
    const now = await readSession();
    return goTo(request, now.status === "ok" ? "/results" : withNext("/login", next, "failed"));
  }
  if (query.get("error") === "access_denied") return goTo(request, withNext("/login", next, "cancel"));
  const code = query.get("code");
  const profile = code ? await fetchProfile(code, saved.state) : null;
  if (!profile) return goTo(request, withNext("/login", next, "failed"));
  return startSession(request, "naver", pickPerson(profile), next);
}
