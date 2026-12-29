import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authorizeUrl, fetchProfile, naverReady, pickPerson } from "./naver";

beforeEach(() => {
  vi.stubEnv("NAVER_LOGIN_CLIENT_ID", "id");
  vi.stubEnv("NAVER_LOGIN_CLIENT_SECRET", "top-secret");
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("pickPerson", () => {
  it.each([
    ["F", "20-29", "woman28"],
    ["F", "60-", "woman66"],
    ["M", "30-39", "man40"],
    ["M", "50-59", "man56"],
    [undefined, "60-", "woman66"],
    ["U", undefined, "man40"],
    [undefined, undefined, "man40"],
  ])("성별 %s, 연령대 %s이면 %s", (gender, age, person) => {
    expect(pickPerson({ gender, age })).toBe(person);
  });
  it("연령대를 몰라도 성별은 맞춘다", () => {
    expect(pickPerson({ gender: "F" })).toMatch(/^woman/);
    expect(pickPerson({ gender: "M" })).toMatch(/^man/);
  });
});

describe("네이버에 보내는 것", () => {
  it("로그인 주소에 Secret을 넣지 않는다", () => {
    expect(authorizeUrl("http://localhost:3000", "s")).not.toContain("top-secret");
  });
  it("키가 하나라도 없으면 네이버 로그인을 끈다", () => {
    vi.stubEnv("NAVER_LOGIN_CLIENT_SECRET", "");
    expect(naverReady()).toBe(false);
    expect(authorizeUrl("http://localhost:3000", "s")).toBeNull();
  });
});

describe("fetchProfile", () => {
  const answer = (...bodies: unknown[]) => {
    const fetch = vi.fn();
    for (const body of bodies) fetch.mockResolvedValueOnce({ json: async () => body });
    vi.stubGlobal("fetch", fetch);
  };
  it("성별과 연령대만 돌려준다", async () => {
    answer({ access_token: "t" }, { resultcode: "00", response: { id: "1", name: "가나다", email: "a@b.c", gender: "F", age: "20-29" } });
    expect(await fetchProfile("c", "s")).toEqual({ gender: "F", age: "20-29" });
  });
  it.each([[[{ error: "invalid_request" }]], [[{ access_token: "t" }, { resultcode: "024" }]], [[null]]])("실패한 답 %j이면 null", async (bodies) => {
    answer(...bodies);
    expect(await fetchProfile("c", "s")).toBeNull();
  });
});
