import { describe, expect, test } from "vitest";
import { PEOPLE } from "@/data/people";
import { exampleItem } from "./example-item";

const see = (id: string, name: string, year?: string) => exampleItem(PEOPLE.find((person) => person.id === id)!, name, year);

test("S5-1 민감한 검사는 받았든 안 받았든 없는 검사와 똑같이 답한다", () => {
  for (const name of ["depression", "cognition", "없는검사", "constructor", "toString"]) expect(see("woman28", name)).toEqual({ kind: "unknown" });
});
test("S5-2 받은 적 없는 검사", () => {
  expect(see("woman28", "stomach")).toEqual({ kind: "never" });
});
test("S5-3 고른 연도에만 기록이 없으면 기록이 있는 연도를 알려 준다", () => {
  expect(see("woman66", "ldl")).toMatchObject({ kind: "skipped", year: 2026 });
  expect(see("woman66", "ldl", "2024")).toMatchObject({ kind: "ok", latest: false });
});
test("S5-5 건너뛴 연도는 기록 없음으로 남긴다", () => {
  const found = see("man56", "glucose");
  expect(found.kind === "ok" && found.history.map(({ year, item }) => [year, !!item])).toEqual([[2020, true], [2022, false], [2024, true], [2026, true]]);
});
test("S5-5 2년 간격을 벗어나 받은 해도 빠뜨리지 않는다", () => {
  const person = PEOPLE.find(({ id }) => id === "man56")!;
  const found = exampleItem({ ...person, exams: person.exams.map((exam) => (exam.year === 2024 ? { ...exam, year: 2025 } : exam)) }, "glucose", undefined);
  expect(found.kind === "ok" && found.history.map(({ year, item }) => [year, !!item])).toEqual([[2020, true], [2022, false], [2024, false], [2025, true], [2026, true]]);
});

describe("구간 막대", () => {
  const rangeOf = (id: string, name: string) => {
    const found = see(id, name);
    return found.kind === "ok" ? found.range : undefined;
  };
  test("S5-7 판정한 구간을 가리킨다", () => {
    const range = rangeOf("man40", "bmi");
    expect(range?.bands[range.current]).toMatchObject({ stage: "borderline", label: "과체중" });
  });
  test("급한 수치, 값이 두 개인 검사, 소견에는 그리지 않는다", () => {
    for (const [id, name] of [["man56", "triglyceride"], ["man56", "bloodPressure"], ["man56", "stomach"]]) expect(rangeOf(id, name), name).toBeNull();
  });
});
