import { expect, test } from "vitest";
import { REGIONS } from "@/data/regions";
import { DEPARTMENTS, mapUrl, placeQuery, readPlace } from "./map-search";

const read = (values: Record<string, string>) => readPlace(new URLSearchParams(values));

test("S7-2 지역은 16개 시·도와 시·군·구, 진료과는 일곱 개다", () => {
  expect([Object.keys(REGIONS).length, Object.values(REGIONS).flat().length, DEPARTMENTS.length]).toEqual([16, 255, 7]);
  for (const districts of Object.values(REGIONS)) expect(new Set(districts).size).toBe(districts.length);
});
test("P7-2 S7-4 네이버 지도에는 지역과 진료과만 보낸다", () => {
  const url = (values: Record<string, string>) => decodeURIComponent(mapUrl(read(values)));
  expect(url({ dept: "내과", region: "서울특별시", district: "강남구" })).toBe("https://map.naver.com/p/search/서울특별시 강남구 내과");
  expect(url({ dept: "내과", region: "세종특별자치시" })).toBe("https://map.naver.com/p/search/세종특별자치시 내과");
  expect(url({ dept: "치과" })).toBe("https://map.naver.com/p/search/치과");
});
test("S1-2 모르는 값과 그 시·도에 없는 시·군·구는 무시한다", () => {
  expect(read({ dept: "없음", region: "도쿄", district: "강남구" })).toEqual({ department: "", region: "", district: "" });
  expect(read({ region: "부산광역시", district: "강남구" })).toEqual({ department: "", region: "부산광역시", district: "" });
  expect(read({ region: "constructor", district: "name" }).region).toBe("");
  expect(`${placeQuery(read({ region: "부산광역시" }))}`).toBe(`${new URLSearchParams({ region: "부산광역시" })}`);
});
