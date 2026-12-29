import { describe, expect, test } from "vitest";
import type { Disease } from "@/data/criteria";
import { PEOPLE, type Exam } from "@/data/people";
import { toItem, todoOf } from "@/judgement/items";
import { koreanDate } from "./date";
import { exampleResults, supportOf } from "./example-results";

const TODAY = "2026-12-29";
const see = (id: string, year?: string, today = TODAY) => exampleResults(PEOPLE.find((person) => person.id === id)!, year, today);
const tests = (items: { test: string }[]) => items.map((item) => item.test);

describe("P5-1 민감한 결과", () => {
  test.each(PEOPLE.map(({ id }) => id))("%s의 요약에 쓰는 값에는 민감한 검사가 없다", (id) => {
    const { items, notTaken, apart } = see(id);
    const summary = [...tests(items), ...notTaken.map(({ item }) => item.test)];
    for (const name of ["depression", "psychosis", "cognition", "hepatitisB", "hepatitisC"]) expect(summary).not.toContain(name);
    expect(apart.length).toBeGreaterThan(0);
  });
  test("P5-3 문항별 답은 넘기지 않는다", () => {
    expect(JSON.stringify(see("woman28").apart)).not.toContain("item9");
  });
  test("P5-2 109 안내는 가장 최근 결과에서만 한다", () => {
    expect(see("woman28").crisis).toBe(true);
    expect(see("woman28", "2024").crisis).toBe(false);
    expect(see("man56").crisis).toBe(false);
  });
});

describe("연도", () => {
  test("S4-14 S4-15 고르지 않으면 최신이고, 없는 연도면 최신으로 바꿨다고 알린다", () => {
    expect(see("man56")).toMatchObject({ year: 2026, latest: true, missing: false, years: [2020, 2024, 2026] });
    expect(see("man56", "2024")).toMatchObject({ year: 2024, latest: false, missing: false });
    for (const year of ["2022", "", "abc", "02024"]) expect(see("man56", year), year).toMatchObject({ year: 2026, missing: true });
  });
  test("S4-17 지난 연도에는 비용과 다음 검진을 보이지 않는다", () => {
    expect(see("man56", "2024")).toMatchObject({ support: null, next: null, notTaken: [] });
  });
  test("S4-13 이번에 받지 않은 검사는 마지막 기록을 보여 준다", () => {
    const { notTaken, items } = see("woman66");
    expect(notTaken.map(({ item, year }) => [item.test, year])).toEqual(expect.arrayContaining([["ldl", expect.any(Number)]]));
    expect(tests(items)).not.toContain("ldl");
  });
});

describe("첫 진료비 지원", () => {
  const exam = (treating: Disease[] = []): Exam => ({ year: 2026, treating, results: [], advice: [] });
  const glucose = (value: number, treating: Disease[] = []) => [toItem({ test: "glucose", value }, { sex: "male", treating })];

  test("P6-2 다음 해 3월 31일까지 안내하고 4월 1일에는 기한이 지났다고 한다", () => {
    expect(supportOf(exam(), glucose(131), "2027-03-31")).toMatchObject({ status: "open", until: "2027년 3월 31일" });
    expect(supportOf(exam(), glucose(131), "2027-04-01")).toMatchObject({ status: "closed" });
  });
  test("P6-4 한국시간으로 날짜를 센다", () => {
    expect(koreanDate(new Date("2027-03-31T14:59:59Z"))).toBe("2027-03-31");
    expect(koreanDate(new Date("2027-03-31T15:00:00Z"))).toBe("2027-04-01");
  });
  test("P6-3 치료 중이거나 대상이 아닌 검사에는 붙이지 않는다", () => {
    expect(supportOf(exam(["diabetes"]), glucose(131, ["diabetes"]), TODAY)).toBeNull();
    expect(supportOf(exam(["hypertension"]), [toItem({ test: "bloodPressure", systolic: 190, diastolic: 95 }, { sex: "male", treating: ["hypertension"] })], TODAY)).toBeNull();
    expect(supportOf(exam(), [toItem({ test: "alt", value: 90 }, { sex: "male", treating: [] })], TODAY)).toBeNull();
    expect(supportOf(exam(), glucose(110), TODAY)).toBeNull();
    expect(supportOf(exam(), glucose(45), TODAY)).toBeNull();
  });
});

test("P4-2 P4-3 P4-4 소견은 정해진 다음 검사를 말하고 암으로 확정하지 않는다", () => {
  const todo = (result: Parameters<typeof toItem>[0]) => todoOf(toItem(result, { sex: "male", treating: [] }));
  expect(todo({ test: "stoolBlood", finding: "잠혈 있음" })).toBe("대장내시경으로 확인해 보세요. 암으로 확인된 것은 아니에요.");
  expect(todo({ test: "liver", finding: "3개월 이내 추적검사" })).toBe("3개월 안에 추적검사를 받아 보세요. 암으로 확인된 것은 아니에요.");
  expect(todo({ test: "lungCt", finding: "경계성 결절" })).toBe("6개월 뒤 추적검사를 받아 보세요.");
  expect(todo({ test: "breast", finding: "판정유보" })).toBe("검진기관에 재검사를 문의하세요.");
  expect(todo({ test: "oral", finding: "치료 필요" })).toBe("치과에서 확인해 보세요.");
});
