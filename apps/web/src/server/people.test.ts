import { describe, expect, test } from "vitest";

import { PEOPLE, type Person } from "@/data/people";
import type { Stage } from "@/data/criteria";
import { eligibleTests } from "./eligibility";
import { judge, needsCrisisLine } from "@/judgement/judge";

const LATEST = 2026;
const person = (id: string) => PEOPLE.find((item) => item.id === id)!;
const exam = (id: string, year = LATEST) =>
  person(id).exams.find((item) => item.year === year)!;
const names = (id: string, year = LATEST) =>
  exam(id, year).results.map((result) => result.test);
const stages = (id: string, year = LATEST) => {
  const { results, treating } = exam(id, year);
  const { sex } = person(id);
  return new Map(
    results.map((result) => [result.test, judge(result, { sex, treating }).stage]),
  );
};

const COMMON = [
  "bmi", "waist", "bloodPressure", "vision", "hearing", "chestXray", "hemoglobin",
  "glucose", "ast", "alt", "ggt", "creatinine", "egfr", "urineProtein", "oral",
];
const LIPID = ["totalCholesterol", "hdl", "triglyceride", "ldl"];
const CANCER = ["stomach", "stoolBlood", "liver", "breast", "cervix", "lungCt"];

describe.each(PEOPLE.map((item) => [item.label, item] as const))("%s의 기록", (label, item) => {
  test("나이 이름표가 2026년 나이와 같다", () => {
    expect(label).toContain(`${LATEST - item.birthYear}세`);
  });

  test("2026년에는 대상인 검사를 빠짐없이, 대상만 받았다", () => {
    expect(names(item.id).sort()).toEqual(eligibleTests(item, LATEST).sort());
  });

  test("모든 연도에 공통 검사가 있고, 같은 검사가 두 번 들어가지 않는다", () => {
    for (const { results } of item.exams) {
      const list = results.map((result) => result.test);
      expect(list).toEqual(expect.arrayContaining(COMMON));
      expect(new Set(list).size).toBe(list.length);
    }
  });

  test("P9-1 지난 연도에는 그 나이에 받을 수 있는 공통·이상지질혈증·암검진과 50세·60세 우울증만 있다", () => {
    const allowed = new Set<string>([...COMMON, ...LIPID, ...CANCER]);
    for (const { year, results } of item.exams.filter((past) => past.year < LATEST)) {
      const eligible = new Set<string>(eligibleTests(item, year));
      if ([50, 60].includes(year - item.birthYear)) allowed.add("depression");
      else allowed.delete("depression");
      for (const { test: name } of results) {
        expect(allowed.has(name) && eligible.has(name), `${year} ${name}`).toBe(true);
      }
    }
  });

  test("연도가 오래된 순이고 짝수 해다", () => {
    const years = item.exams.map((past) => past.year);
    expect(years).toEqual([...years].sort());
    expect(years.every((year) => year % 2 === 0)).toBe(true);
  });

  test("기준이 없거나 확인할 수 없는 값이 없다", () => {
    for (const { year } of item.exams) {
      const found = [...stages(item.id, year).values()];
      expect(found).not.toContain("unknown");
      expect(found).not.toContain("noCriteria");
    }
  });
});

describe("인물마다 보여 줄 상황 (화면 정책 9장)", () => {
  const without = (id: string, ...hidden: string[]) =>
    new Set([...stages(id)].filter(([name]) => !hidden.includes(name)).map(([, stage]) => stage));

  test("28세 여성: 따로 보는 결과에만 의심이 있고 109를 안내한다", () => {
    const open = without("woman28", "depression", "psychosis");
    expect(open.has("suspected")).toBe(false);
    expect(stages("woman28").get("depression")).toBe("suspected");
    const score = exam("woman28").results.find((result) => result.test === "depression")!;
    expect(needsCrisisLine(score)).toBe(true);
    expect(stages("woman28", 2024).get("hemoglobin")).toBe("normal");
    expect(stages("woman28").get("hemoglobin")).toBe("borderline");
  });

  test("40세 남성: 기록이 한 번이고 경계까지만 있다", () => {
    expect(person("man40").exams).toHaveLength(1);
    const allowed: (Stage | null)[] = ["borderline", "normal", null];
    expect([...without("man40")].every((stage) => allowed.includes(stage))).toBe(true);
    expect(without("man40").has("borderline")).toBe(true);
  });

  test("56세 남성: 2022년을 건너뛰었고 빠른 진료 권장과 의심이 있다", () => {
    expect(person("man56").exams.map((past) => past.year)).toEqual([2020, 2024, 2026]);
    expect(stages("man56").get("triglyceride")).toBe("urgent");
    expect(stages("man56").get("stoolBlood")).toBe("suspected");
    expect(names("man56", 2024)).not.toContain("triglyceride");
  });

  test("66세 여성: 치료 중, 판정 보류, 올해 대상이 아닌 이상지질혈증", () => {
    expect(stages("woman66", 2020).get("bloodPressure")).toBe("suspected");
    expect(stages("woman66").get("bloodPressure")).toBe("treating");
    expect(stages("woman66").get("breast")).toBe("hold");
    expect(names("woman66")).not.toContain("ldl");
    expect(names("woman66", 2024)).toContain("ldl");
  });
});

describe("P9-2 우울증 검사 대상", () => {
  const taken = (birthYear: number, year: number): Person => ({
    id: "test", label: "", sex: "male", birthYear, highRisk: false,
    exams: [{ year, treating: [], advice: [], results: [{ test: "depression", total: 0, item9: 0 }] }],
  });
  const target = (item: Person) => eligibleTests(item, LATEST).includes("depression");

  test.each([
    ["34세, 2년 전에 받음", 1992, 2024, true],
    ["36세, 34세에 받음", 1990, 2024, true],
    ["38세, 36세에 받음", 1988, 2024, false],
    ["40세, 38세에 받음", 1986, 2024, true],
    ["49세, 40세에 받음", 1977, 2017, false],
    ["18세", 2008, 2024, false],
    ["80세", 1946, 2024, false],
  ])("%s", (_name, birthYear, year, expected) => {
    expect(target(taken(birthYear, year))).toBe(expected);
  });
});
