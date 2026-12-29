import "server-only";
import { PEOPLE } from "@/data/people";

// 테스트에서 가짜 네이버 서버로 바꿀 때만 환경 변수를 쓴다.
const LOGIN = () => process.env.NAVER_LOGIN_ORIGIN ?? "https://nid.naver.com";
const API = () => process.env.NAVER_API_ORIGIN ?? "https://openapi.naver.com";
const TIMEOUT_MS = 5000;

function keys() {
  const id = process.env.NAVER_LOGIN_CLIENT_ID;
  const secret = process.env.NAVER_LOGIN_CLIENT_SECRET;
  return id && secret ? { id, secret } : null;
}

export const naverReady = () => keys() !== null;
export const callbackUrl = (origin: string) => `${origin}/login/naver/callback`;

export function authorizeUrl(origin: string, state: string): string | null {
  const key = keys();
  if (!key) return null;
  const query = new URLSearchParams({ response_type: "code", client_id: key.id, redirect_uri: callbackUrl(origin), state });
  return `${LOGIN()}/oauth2.0/authorize?${query}`;
}

export type Profile = { gender?: string; age?: string };

/** code를 확인하고 성별과 연령대만 꺼낸다. 토큰과 나머지 정보는 이 함수 밖으로 내보내지 않는다(P8-7). */
export async function fetchProfile(code: string, state: string): Promise<Profile | null> {
  const key = keys();
  if (!key) return null;
  try {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    const token = await fetch(`${LOGIN()}/oauth2.0/token`, {
      method: "POST",
      body: new URLSearchParams({ grant_type: "authorization_code", client_id: key.id, client_secret: key.secret, code, state }),
      cache: "no-store",
      signal,
    }).then((r) => r.json());
    // 네이버는 실패해도 200으로 답한다.
    if (typeof token?.access_token !== "string") return null;

    const me = await fetch(`${API()}/v1/nid/me`, {
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
      signal,
    }).then((r) => r.json());
    if (me?.resultcode !== "00" || !me.response?.id) return null;
    return { gender: me.response.gender, age: me.response.age };
  } catch {
    return null;
  }
}

const SEX: Record<string, string> = { F: "female", M: "male" };
const FALLBACK = "man40";

/** 인물의 이름표가 2026년 검진 때의 나이라서 해가 바뀌어도 그 나이와 비교한다. 성별이 같은 가상 인물 가운데 나이가 가장 가까운 사람을 고른다. 모르면 정해 둔 한 사람을 쓴다(P8-8). */
export function pickPerson({ gender, age }: Profile, examYear = 2026): string {
  const sex = SEX[gender ?? ""];
  const from = Number.parseInt(age ?? "", 10);
  if (!sex && Number.isNaN(from)) return FALLBACK;
  const people = PEOPLE.filter((p) => !sex || p.sex === sex);
  if (Number.isNaN(from)) return people[0].id;
  const far = (p: (typeof PEOPLE)[number]) => Math.abs(examYear - p.birthYear - (from + 5));
  return people.reduce((a, b) => (far(b) < far(a) ? b : a)).id;
}
