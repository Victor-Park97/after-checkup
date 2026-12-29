import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { findHospitals } from "./hospitals";

const answer = vi.fn();
beforeEach(() => {
  vi.stubEnv("NAVER_SEARCH_CLIENT_ID", "id");
  vi.stubEnv("NAVER_SEARCH_CLIENT_SECRET", "secret");
  vi.stubGlobal("fetch", answer);
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  answer.mockReset();
});

test("P7-1 네이버가 준 순서대로 이름, 분류, 주소만 꺼낸다", async () => {
  const items = [
    { title: "<b>나</b> &amp; 내과", category: "병원,의원>내과", roadAddress: "서울특별시 강남구 가로 1 2층", address: "지번", link: "https://example.com", telephone: "" },
    { title: "가병원", category: "건강,의료>종합병원", roadAddress: "", address: "서울특별시 강남구 가동 1" },
  ];
  answer.mockResolvedValue(Response.json({ items }));
  expect(await findHospitals("서울특별시 강남구 내과")).toEqual([
    { name: "나 & 내과", kind: "내과", address: "서울특별시 강남구 가로 1 2층" },
    { name: "가병원", kind: "종합병원", address: "서울특별시 강남구 가동 1" },
  ]);
  expect(new URL(answer.mock.calls[0][0]).searchParams.get("query")).toBe("서울특별시 강남구 내과");
});
test("S7-9 받지 못하면 null이고, 결과가 없는 것과 구분한다", async () => {
  answer.mockResolvedValueOnce(new Response("", { status: 429 }));
  expect(await findHospitals("내과")).toBeNull();
  answer.mockRejectedValueOnce(new Error("끊김"));
  expect(await findHospitals("내과")).toBeNull();
  answer.mockResolvedValueOnce(Response.json({ items: [] }));
  expect(await findHospitals("내과")).toEqual([]);
  vi.stubEnv("NAVER_SEARCH_CLIENT_SECRET", "");
  expect(await findHospitals("내과")).toBeNull();
  expect(answer).toHaveBeenCalledTimes(3);
});
