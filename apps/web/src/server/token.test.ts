import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MissingSecretError, SESSION_MS, STATE_MS, openSession, openState, sealSession, sealState } from "./token";

const NOW = Date.UTC(2027, 0, 3);

beforeEach(() => vi.stubEnv("SESSION_SECRET", "a".repeat(32)));
afterEach(() => vi.unstubAllEnvs());

describe("세션", () => {
  it("1시간 동안 쓸 수 있고 그 뒤에는 만료로 구분된다", async () => {
    const token = await sealSession("demo", "woman28", NOW);
    expect(await openSession(token, NOW + SESSION_MS - 1)).toMatchObject({ status: "ok", session: { via: "demo", person: "woman28" } });
    expect((await openSession(token, NOW + SESSION_MS)).status).toBe("expired");
  });
  it("없거나 고쳤거나 다른 비밀값으로 만든 쿠키는 받지 않는다", async () => {
    const [head, , sign] = (await sealSession("demo", "woman28", NOW)).split(".");
    const forged = Buffer.from(JSON.stringify({ aud: "session", person: "man56", until: NOW * 2 })).toString("base64url");
    vi.stubEnv("SESSION_SECRET", "b".repeat(32));
    const other = await sealSession("demo", "woman28", NOW);
    vi.stubEnv("SESSION_SECRET", "a".repeat(32));
    for (const token of [undefined, "", "a.b.c", `${head}.${forged}.${sign}`, other]) expect(await openSession(token, NOW)).toEqual({ status: "none" });
  });
  it("지금 없는 인물이면 로그인하지 않은 것으로 본다", async () => {
    expect(await openSession(await sealSession("demo", "nobody", NOW), NOW)).toEqual({ status: "none" });
  });
  it("비밀값이 없거나 짧으면 로그인 문제와 구분되는 오류를 낸다", async () => {
    vi.stubEnv("SESSION_SECRET", "short");
    await expect(openSession(undefined, NOW)).rejects.toThrow(MissingSecretError);
  });
});

describe("네이버로 보낸 state", () => {
  it("10분이 지나면 쓸 수 없다", async () => {
    const token = await sealState({ state: "s", next: "/results" }, NOW);
    expect(await openState(token, NOW + STATE_MS - 1)).toEqual({ state: "s", next: "/results" });
    expect(await openState(token, NOW + STATE_MS)).toBeNull();
  });
  it("세션 쿠키와 바꿔 쓸 수 없다", async () => {
    expect(await openSession(await sealState({ state: "s", next: null }, NOW), NOW)).toEqual({ status: "none" });
    expect(await openState(await sealSession("demo", "woman28", NOW), NOW)).toBeNull();
  });
});
