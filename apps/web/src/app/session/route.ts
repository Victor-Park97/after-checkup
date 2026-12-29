import { readSession } from "@/server/session";

/** 다른 탭에서 로그인이 바뀌었는지 비교할 번호만 준다(S3-18). */
export async function GET() {
  const state = await readSession();
  return Response.json({ id: state.status === "none" ? null : state.session.id }, { headers: { "Cache-Control": "no-store" } });
}
