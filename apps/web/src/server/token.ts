import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { PEOPLE } from "@/data/people";

export const SESSION_COOKIE = "session";
export const STATE_COOKIE = "naver_state";
export const SESSION_MS = 60 * 60 * 1000;
export const STATE_MS = 10 * 60 * 1000;

export class MissingSecretError extends Error {}

function secret(): Uint8Array {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) throw new MissingSecretError("SESSION_SECRET이 없거나 32자보다 짧다");
  return new TextEncoder().encode(value);
}

const seal = (kind: string, data: Record<string, unknown>) =>
  new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setAudience(kind).sign(secret());

async function open(kind: string, token: string | undefined): Promise<Record<string, unknown> | null> {
  const key = secret();
  if (!token) return null;
  try {
    return (await jwtVerify(token, key, { audience: kind, algorithms: ["HS256"] })).payload;
  } catch {
    return null;
  }
}

export type Session = { id: string; via: "naver" | "demo"; person: string; until: number };
export type SessionState = { status: "ok" | "expired"; session: Session } | { status: "none" };

export const sealSession = (via: Session["via"], person: string, now = Date.now()) =>
  seal(SESSION_COOKIE, { id: crypto.randomUUID(), via, person, until: now + SESSION_MS });

/** 만료 시각을 표준 exp가 아닌 until에 둔다. exp를 쓰면 만료된 것과 위조된 것을 구분할 수 없다(S3-1). */
export async function openSession(token: string | undefined, now = Date.now()): Promise<SessionState> {
  const data = (await open(SESSION_COOKIE, token)) as Session | null;
  if (!data || !PEOPLE.some((p) => p.id === data.person)) return { status: "none" };
  const session: Session = { id: data.id, via: data.via, person: data.person, until: data.until };
  return { status: now < session.until ? "ok" : "expired", session };
}

export type LoginState = { state: string; next: string | null };

export const sealState = (data: LoginState, now = Date.now()) => seal(STATE_COOKIE, { ...data, until: now + STATE_MS });

export async function openState(token: string | undefined, now = Date.now()): Promise<LoginState | null> {
  const data = (await open(STATE_COOKIE, token)) as (LoginState & { until: number }) | null;
  return data && now < data.until ? { state: data.state, next: data.next } : null;
}
