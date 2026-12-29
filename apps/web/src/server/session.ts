import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse, connection, type NextRequest } from "next/server";
import { PEOPLE, type Person } from "@/data/people";
import { withNext } from "./next-path";
import { MissingSecretError, SESSION_COOKIE, openSession, sealSession, type Session } from "./token";

const DAY = 24 * 60 * 60;

export async function readSession() {
  // 만료를 확인하려고 현재 시각을 읽으므로 미리 만들어 두는 화면에서 제외한다.
  await connection();
  return openSession((await cookies()).get(SESSION_COOKIE)?.value);
}

/** 결과를 읽는 모든 함수가 거치는 권한 검사. 인물 번호는 여기에서만 나온다(S3-4). */
export async function requirePerson(here: string): Promise<{ person: Person; session: Session }> {
  const state = await readSession();
  if (state.status !== "ok") redirect(withNext("/login", here, state.status === "expired" ? "expired" : "login"));
  return { person: PEOPLE.find((p) => p.id === state.session.person)!, session: state.session };
}

export const cookieOptions = (request: NextRequest, maxAge: number, path = "/") => ({
  httpOnly: true,
  sameSite: "lax" as const,
  // 개발 주소는 http라 Safari가 Secure 쿠키를 저장하지 않는다.
  secure: request.nextUrl.protocol === "https:",
  path,
  maxAge,
});

export const goTo = (request: NextRequest, path: string) => {
  const response = NextResponse.redirect(new URL(path, request.nextUrl.origin), 303);
  response.headers.set("Cache-Control", "no-store");
  return response;
};

export async function startSession(request: NextRequest, via: Session["via"], person: string, next: string | null) {
  const response = goTo(request, next ?? "/results");
  response.cookies.set(SESSION_COOKIE, await sealSession(via, person), cookieOptions(request, DAY));
  return response;
}

/** 다른 사이트의 양식이 대신 로그인시키거나 로그아웃시키지 못하게 한다. */
export const isSameOrigin = (request: NextRequest) => request.headers.get("origin") === request.nextUrl.origin;

/** 비밀값이 없으면 다시 로그인해도 해결되지 않으므로 오류를 안내하는 화면으로 보낸다(S3-8). */
export const withSecret = (handle: (request: NextRequest) => Promise<NextResponse>) => async (request: NextRequest) => {
  try {
    return await handle(request);
  } catch (error) {
    if (error instanceof MissingSecretError) return goTo(request, "/results");
    throw error;
  }
};
