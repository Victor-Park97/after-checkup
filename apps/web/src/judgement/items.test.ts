import { expect, test } from "vitest";
import { byUrgency, meaningOf, pointsUntil, previous, toItem, type ExamItems } from "./items";

const healthy = { sex: "male", treating: [] } as const;
const glucose = (value: number) => toItem({ test: "glucose", value }, healthy);
const pressure = (systolic: number, diastolic: number) => toItem({ test: "bloodPressure", systolic, diastolic }, healthy);

test("혈압은 위아래를 한 값으로 쓰고 추이는 위 혈압으로 그린다", () => {
  expect(pressure(131, 84)).toMatchObject({ name: "혈압", value: "131/84", unit: "mmHg", stage: "borderline", points: [131, 84] });
});

test("S4-16 건너뛴 해가 있어도 순서와 상관없이 바로 앞의 기록을 찾는다", () => {
  const exams: ExamItems[] = [
    { year: 2026, items: [glucose(131)] },
    { year: 2020, items: [glucose(95)] },
    { year: 2022, items: [glucose(105)] },
    { year: 2024, items: [pressure(118, 76)] },
  ];
  expect(previous(exams, 2026, "glucose")).toMatchObject({ year: 2022, item: { value: "105" } });
  expect(previous(exams, 2020, "glucose")).toBeUndefined();
  expect(pointsUntil(exams, 2022, "glucose")).toEqual([95, 105]);
});

test("P4-1 급한 단계가 먼저이고, 같은 단계면 나빠진 것이 먼저다. 판정하지 않은 값은 맨 뒤다", () => {
  const ldl = toItem({ test: "ldl", value: 120 }, { sex: "male", treating: ["diabetes"] });
  const before = [glucose(105), pressure(118, 76)];
  const now = [ldl, glucose(110), pressure(131, 84), toItem({ test: "triglyceride", value: 250 }, healthy)];
  const exams = [{ year: 2024, items: before }, { year: 2026, items: now }];
  expect(byUrgency(exams, 2026, now).map((item) => item.test)).toEqual(["triglyceride", "bloodPressure", "glucose", "ldl"]);
});

test("P4-4 암이 의심되는 소견의 뜻에는 암으로 확인된 것이 아니라고 쓴다", () => {
  for (const test of ["stomach", "stoolBlood", "colonoscopy", "liver", "breast", "cervix", "lungCt"] as const) expect(meaningOf({ test, stage: "suspected" }), test).toContain("암으로 확인된 것은 아니에요");
  expect(meaningOf({ test: "glucose", stage: "suspected" })).not.toContain("암");
});
