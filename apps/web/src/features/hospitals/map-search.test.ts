import { expect, test } from "vitest";
import { DEPARTMENTS, REGIONS, known, mapUrl } from "./map-search";

test("S7-2 지역은 17개 시·도, 진료과는 일곱 개다", () => {
  expect([REGIONS.length, DEPARTMENTS.length]).toEqual([17, 7]);
});
test("P7-2 S7-4 네이버 지도에는 지역과 진료과만 보낸다", () => {
  expect(decodeURIComponent(mapUrl("서울", "내과"))).toBe("https://map.naver.com/p/search/서울 내과");
  expect(decodeURIComponent(mapUrl("", "치과"))).toBe("https://map.naver.com/p/search/치과");
});
test("S1-2 모르는 값은 무시한다", () => {
  expect([known(REGIONS, "서울"), known(REGIONS, "도쿄"), known(DEPARTMENTS, null)]).toEqual(["서울", "", ""]);
});
