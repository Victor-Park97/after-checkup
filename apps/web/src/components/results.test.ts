import { expect, test } from "vitest";
import type { Disease, Stage } from "@/data/criteria";
import { toItem, type Item } from "@/judgement/items";
import { placeLabels } from "./body-figure";
import { changeText, headline, toMarks } from "./results";

const of = (...stages: (Stage | null)[]) => stages.map((stage) => ({ stage }) as Item);

test.each([
  ["S4-2", of("urgent", "suspected", "normal"), "빨리 진료받아 볼 항목이 1개 있어요"],
  ["S4-3", of("suspected", "suspected", "noCriteria"), "진료가 필요한 항목이 2개 있어요"],
  ["S4-5", of("noCriteria", "hold", "unknown", "borderline"), "다시 확인할 항목이 3개 있어요"],
  ["S4-6", of("borderline", "treating"), "관리하면 좋은 항목이 1개 있어요"],
  ["S4-7", of("treating", "normal"), "치료 중인 항목을 계속 관리해 주세요"],
  ["S4-8", of("normal", "normal"), "검사한 항목은 모두 정상 범위예요"],
  ["판정 없음", of(null), null],
])("%s 한 줄 요약", (_, items, text) => {
  expect(headline(items)).toBe(text);
});

test.each([
  ["민감한 검사에 질환 의심이 있으면 다른 항목보다 먼저", of("borderline"), of("suspected"), "따로 확인할 결과가 있어요"],
  ["민감한 검사에만 확인할 것이 있음", of("normal", "treating"), of("borderline"), "따로 확인할 결과가 있어요"],
  ["다른 항목에 확인할 것이 있고 민감한 검사는 경계", of("borderline"), of("borderline"), "관리하면 좋은 항목이 1개 있어요"],
  ["민감한 검사가 정상", of("normal"), of("normal"), "검사한 항목은 모두 정상 범위예요"],
])("S4-4 %s", (_, items, apart, text) => {
  expect(headline(items, apart)).toBe(text);
});

test("모든 부위에 확인할 것이 있어도 이름표가 그림 안에 있다", () => {
  const tests = ["bloodPressure", "glucose", "ast", "egfr", "chestXray", "stomach", "stoolBlood", "oral", "hearing"] as const;
  const marks = toMarks(tests.map((test) => ({ test, name: test, value: "1", stage: "suspected", label: null, sources: [] })));
  expect(marks).toHaveLength(tests.length);
  // 그림 아래 끝은 296이고 이름 밑에 상태가 14만큼 더 내려간다.
  for (const { y } of placeLabels(marks)) expect(y + 14).toBeLessThan(296);
});

const item = (test: "ast" | "alt" | "ggt" | "glucose", value: number, treating: Disease[] = []) => toItem({ test, value }, { sex: "male", treating });

test("S4-11 부위에는 가장 급한 단계의 색을 쓰고 정상인 검사는 창에 넣지 않는다", () => {
  expect(toMarks([item("ast", 20), item("ggt", 72), item("alt", 90)])).toEqual([
    {
      name: "간",
      status: "suspected",
      x: 140,
      y: 128,
      tests: [
        { name: "ALT", value: "90 U/L", status: "suspected" },
        { name: "감마지티피", value: "72 U/L", status: "borderline" },
      ],
    },
  ]);
});

test("P4-5 달라진 점은 단계로 말하고, 앞의 기록이 없으면 말하지 않는다", () => {
  const exams = [
    { year: 2022, items: [item("glucose", 95)] },
    { year: 2024, items: [item("glucose", 105)] },
    { year: 2026, items: [item("glucose", 110)] },
  ];
  expect(changeText(exams, 2022, exams[0].items[0])).toBeUndefined();
  expect(changeText(exams, 2024, exams[1].items[0])).toBe("2022년 정상 → 경계");
  expect(changeText(exams, 2026, exams[2].items[0])).toBe("2024년과 같은 단계예요");
});
