import { describe, expect, test } from "vitest";
import { bmiOf, koreanYear, parseMine, readForm, toExams, withExam, type Mine } from "./record";

const form = (values: Record<string, string>, treating: string[] = []) => {
  const data = new FormData();
  for (const [name, value] of Object.entries({ sex: "male", year: "2026", ...values })) data.set(name, value);
  treating.forEach((disease) => data.append("treating", disease));
  return readForm(data);
};

describe("적은 값 읽기", () => {
  test("S12-3 있는 항목만 적으면 된다", () => {
    expect(form({ glucose: " 131 ", hemoglobin: "13.2" }, ["diabetes"])).toEqual({
      errors: null,
      sex: "male",
      exam: { year: 2026, treating: ["diabetes"], values: { hemoglobin: 13.2, glucose: 131 } },
    });
  });
  test("S12-3 성별과 연도는 꼭 필요하다", () => {
    expect(form({ sex: "", year: "" }).errors).toEqual({ sex: "성별을 골라 주세요", year: "검진 연도를 골라 주세요" });
  });
  test.each(["abc", "0", "-3", "1e3", "1,200", "0x10", "123456"])("S12-7 %s는 숫자로 보지 않는다", (glucose) => {
    expect(form({ glucose }).errors).toEqual({ glucose: "숫자로 적어 주세요" });
  });
  test("S12-8 자릿수가 다르면 반올림하지 않고 알린다", () => {
    expect(form({ glucose: "99.5", bmi: "24.95", waist: "82.55" }).errors).toEqual({ glucose: "소수점 없이 적어 주세요", bmi: "소수 첫째 자리까지 적어 주세요" });
  });
  test.each([
    [{ systolic: "130" }, { diastolic: "위아래 혈압을 모두 적어 주세요" }],
    [{ diastolic: "80" }, { systolic: "위아래 혈압을 모두 적어 주세요" }],
    [{ systolic: "80", diastolic: "80" }, { systolic: "위 혈압이 아래보다 높아야 해요" }],
    [{ systolic: "abc", diastolic: "80" }, { systolic: "숫자로 적어 주세요" }],
  ])("S12-9 혈압 %j", (values, errors) => {
    expect(form(values).errors).toEqual(errors);
  });
  test("S12-10 수치가 하나도 없으면 저장하지 않는다", () => {
    expect(form({}, ["diabetes"]).errors).toEqual({ form: "수치를 하나 이상 적어 주세요" });
  });
});

const mine: Mine = {
  version: 1,
  sex: "female",
  exams: [
    { year: 2024, treating: [], values: { glucose: 95 } },
    { year: 2026, treating: ["diabetes"], values: { systolic: 118, diastolic: 76, ldl: 120 } },
  ],
};
const changed = (change: (saved: { version: unknown; sex: unknown; exams: { year: unknown; treating: unknown; values: Record<string, unknown> }[] }) => void) => {
  const copy = structuredClone(mine);
  change(copy);
  return JSON.stringify(copy);
};

describe("저장된 내용 읽기", () => {
  test("적은 그대로 돌아온다", () => {
    expect(parseMine(JSON.stringify(mine))).toEqual(mine);
  });
  test.each([
    ["JSON이 아님", "{"],
    ["빈 값", "null"],
    ["다른 버전", changed((it) => (it.version = 2))],
    ["없는 성별", changed((it) => (it.sex = "x"))],
    ["기록 없음", changed((it) => (it.exams = []))],
    ["같은 연도 두 번", changed((it) => (it.exams[0].year = 2026))],
    ["글자로 된 연도", changed((it) => (it.exams[0].year = "2024"))],
    ["모르는 병", changed((it) => (it.exams[0].treating = ["copd"]))],
    ["모르는 항목", changed((it) => (it.exams[0].values.depression = 3))],
    ["글자로 된 수치", changed((it) => (it.exams[0].values.glucose = "95"))],
    ["수치 없음", changed((it) => (it.exams[0].values = {}))],
    ["혈압 하나", changed((it) => delete it.exams[1].values.diastolic)],
  ])("S12-14 %s이면 읽지 않는다", (_, text) => {
    expect(parseMine(text)).toBeNull();
  });
});

describe("기록 더하기", () => {
  const exam = (year: number) => ({ year, treating: [], values: { glucose: 131 } });
  test("S12-5 같은 연도는 바꾸고 다른 연도는 연도순으로 더한다", () => {
    expect(withExam(mine, "female", exam(2024)).exams).toEqual([exam(2024), mine.exams[1]]);
    expect(withExam(mine, "female", exam(2022)).exams.map(({ year }) => year)).toEqual([2022, 2024, 2026]);
    expect(withExam(null, "male", exam(2026))).toEqual({ version: 1, sex: "male", exams: [exam(2026)] });
  });
  test("S12-5 연도를 고치면 원래 연도는 남지 않는다", () => {
    expect(withExam(mine, "female", exam(2023), 2024).exams.map(({ year }) => year)).toEqual([2023, 2026]);
  });
});

test("P3-12 당뇨병을 치료 중이라고 적은 해에만 LDL을 판정하지 않는다", () => {
  const values = { ldl: 120, glucose: 140 };
  const exams = toExams({ version: 1, sex: "male", exams: [{ year: 2024, treating: [], values }, { year: 2026, treating: ["diabetes"], values }] });
  const stages = exams.map(({ items }) => Object.fromEntries(items.map(({ test, stage }) => [test, stage])));
  expect(stages).toEqual([{ glucose: "suspected", ldl: "normal" }, { glucose: "treating", ldl: null }]);
});

test("S12-5 올해는 한국시간으로 센다", () => {
  expect(koreanYear(new Date("2026-12-31T14:59:59Z"))).toBe(2026);
  expect(koreanYear(new Date("2026-12-31T15:00:00Z"))).toBe(2027);
});

test("S12-23 키와 몸무게로 체질량지수를 계산하고, 적는 중이거나 미터로 적으면 계산하지 않는다", () => {
  expect(bmiOf("175", "70")).toBe(22.9);
  expect(bmiOf("160.5", "64.3")).toBe(25);
  for (const [height, weight] of [["17", "70"], ["1.75", "70"], ["175", "7"], ["", "70"], ["175", ""], ["키", "70"], ["0", "0"], ["-175", "70"], ["0xAF", "70"], ["1e2", "70"]]) expect(bmiOf(height, weight), `${height}, ${weight}`).toBeNull();
});
