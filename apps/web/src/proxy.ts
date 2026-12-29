import { NextResponse, type NextRequest } from "next/server";
import { withNext } from "@/server/next-path";
import { MissingSecretError, SESSION_COOKIE, openSession } from "@/server/token";

/** 빈 결과 화면이 잠깐 보이지 않게 먼저 거른다. 실제 권한 검사는 requirePerson이 한다(S3-3). */
export async function proxy(request: NextRequest) {
  try {
    const state = await openSession(request.cookies.get(SESSION_COOKIE)?.value);
    if (state.status === "ok") return NextResponse.next();
    const { pathname, search, origin } = request.nextUrl;
    return NextResponse.redirect(new URL(withNext("/login", pathname + search, state.status === "expired" ? "expired" : "login"), origin));
  } catch (error) {
    // 비밀값이 없으면 다시 로그인해도 해결되지 않으므로 화면의 오류 안내로 넘긴다(S3-8).
    if (error instanceof MissingSecretError) return NextResponse.next();
    throw error;
  }
}

export const config = { matcher: ["/results", "/results/:path*"] };
