import { describe, expect, test } from "vitest";

import {
  FINDING_TESTS,
  NUMBER_TESTS,
  SOURCES,
  type FindingTestId,
  type NumberTestId,
  type Sex,
  type Stage,
} from "@/data/criteria";
import { judge, needsCrisisLine, type Subject } from "./judge";

const man: Subject = { sex: "male", treating: [] };
const woman: Subject = { sex: "female", treating: [] };

type Row = [value: number, stage: Stage];
const both: Partial<Record<NumberTestId, Row[]>> = {
  bmi: [[18.4, "borderline"], [18.5, "normal"], [24.9, "normal"], [25, "borderline"], [29.9, "borderline"], [30, "suspected"]],
  glucose: [[53, "urgent"], [54, "normal"], [99, "normal"], [100, "borderline"], [125, "borderline"], [126, "suspected"]],
  totalCholesterol: [[199, "normal"], [200, "borderline"], [239, "borderline"], [240, "suspected"]],
  hdl: [[39, "suspected"], [40, "borderline"], [59, "borderline"], [60, "normal"]],
  triglyceride: [[149, "normal"], [150, "borderline"], [199, "borderline"], [200, "suspected"], [499, "suspected"], [500, "urgent"]],
  ldl: [[129, "normal"], [130, "borderline"], [159, "borderline"], [160, "suspected"]],
  ast: [[40, "normal"], [41, "borderline"], [50, "borderline"], [51, "suspected"], [199, "suspected"], [200, "urgent"]],
  alt: [[35, "normal"], [36, "borderline"], [45, "borderline"], [46, "suspected"], [174, "suspected"], [175, "urgent"]],
  creatinine: [[1.5, "normal"], [1.51, "suspected"]],
  egfr: [[29.9, "urgent"], [30, "suspected"], [59.9, "suspected"], [60, "normal"]],
  boneDensity: [[-2.6, "suspected"], [-2.5, "suspected"], [-2.4, "borderline"], [-1.1, "borderline"], [-1, "normal"], [0.3, "normal"]],
  legFunction: [[10, "normal"], [11, "borderline"], [19, "borderline"], [20, "suspected"]],
  balanceEyesClosed: [[0, "suspected"], [5, "suspected"], [6, "borderline"], [14, "borderline"], [15, "normal"]],
  balanceEyesOpen: [[9, "suspected"], [10, "borderline"], [19, "borderline"], [20, "normal"]],
  cognition: [[0, "normal"], [5, "normal"], [6, "suspected"], [30, "suspected"]],
  plaque: [[0, "normal"], [0.9, "normal"], [1, "borderline"], [2.9, "borderline"], [3, "suspected"]],
};
const bySex: Partial<Record<NumberTestId, Record<Sex, Row[]>>> = {
  waist: {
    male: [[89.9, "normal"], [90, "suspected"]],
    female: [[84.9, "normal"], [85, "suspected"]],
  },
  hemoglobin: {
    male: [[7.9, "urgent"], [8, "suspected"], [11.9, "suspected"], [12, "borderline"], [12.9, "borderline"], [13, "normal"], [16.5, "normal"], [16.6, "noCriteria"]],
    female: [[7.9, "urgent"], [8, "suspected"], [9.9, "suspected"], [10, "borderline"], [11.9, "borderline"], [12, "normal"], [15.5, "normal"], [15.6, "noCriteria"]],
  },
  ggt: {
    male: [[10, "noCriteria"], [11, "normal"], [63, "normal"], [64, "borderline"], [77, "borderline"], [78, "suspected"]],
    female: [[7, "noCriteria"], [8, "normal"], [35, "normal"], [36, "borderline"], [45, "borderline"], [46, "suspected"]],
  },
};
const numberRows = (Object.keys(NUMBER_TESTS) as NumberTestId[]).flatMap((id) =>
  [man, woman].flatMap((subject) =>
    (both[id] ?? bySex[id]?.[subject.sex] ?? []).map(
      ([value, stage]) => [id, subject.sex, value, stage, subject] as const,
    ),
  ),
);

describe("수치 판정 (정책 10장)", () => {
  test("경계값 표에 빠진 검사가 없다", () => {
    const covered = new Set(numberRows.map(([id]) => id));
    expect([...covered].sort()).toEqual(Object.keys(NUMBER_TESTS).sort());
  });

  test.each(numberRows)("%s %s %d → %s", (id, _sex, value, stage, subject) => {
    expect(judge({ test: id, value }, subject).stage).toBe(stage);
  });

  test("P3-9 두 구간 사이의 값은 반올림하지 않는다", () => {
    for (const [id, value] of [["bmi", 24.95], ["hemoglobin", 12.95], ["glucose", 99.5], ["ast", 40.5], ["legFunction", 10.4]] as const) {
      expect(judge({ test: id, value }, man).stage).toBe("unknown");
    }
  });

  test("P3-6 나올 수 없는 값은 정상으로 처리하지 않는다", () => {
    const bad: [NumberTestId, number][] = [["bmi", 0], ["glucose", -1], ["egfr", 0], ["cognition", 31], ["plaque", 5.1], ["balanceEyesOpen", -1]];
    for (const id of Object.keys(NUMBER_TESTS) as NumberTestId[]) {
      bad.push([id, NaN], [id, Infinity]);
    }
    for (const [id, value] of bad) {
      expect(judge({ test: id, value }, man).stage, `${id} ${value}`).toBe("unknown");
    }
  });
});

test.each([
  [119, 79, "normal"], [120, 79, "borderline"], [119, 80, "borderline"], [139, 89, "borderline"],
  [140, 70, "suspected"], [118, 90, "suspected"], [179, 109, "suspected"],
  [180, 85, "urgent"], [150, 110, "urgent"],
  [80, 120, "unknown"], [120, 120, "unknown"], [-120, 80, "unknown"], [120, 0, "unknown"], [120.5, 80, "unknown"], [NaN, 80, "unknown"],
] as const)("P3-5 혈압 %d/%d → %s", (systolic, diastolic, stage) => {
  expect(judge({ test: "bloodPressure", systolic, diastolic }, man).stage).toBe(stage);
});

test.each([
  ["tone", 39, 39, "normal"], ["tone", 39, 40, "suspected"], ["tone", 40, 20, "suspected"], ["tone", -5, 0, "normal"], ["tone", NaN, 20, "unknown"],
  ["whisper", 3, 6, "normal"], ["whisper", 6, 2, "suspected"], ["whisper", 7, 6, "unknown"], ["whisper", -1, 6, "unknown"],
] as const)("P3-11 청력 %s %d/%d → %s", (method, left, right, stage) => {
  expect(judge({ test: "hearing", method, left, right }, woman).stage).toBe(stage);
});

test.each([
  [70, 80, 80, "normal", null],
  [69.9, 80, 80, "suspected", "만성폐쇄성폐질환 의심"],
  [69.9, 79, 79, "suspected", "만성폐쇄성폐질환 의심"],
  [70, 79.9, 80, "suspected", "기타 폐기능 이상"],
  [70, 80, 79.9, "suspected", "기타 폐기능 이상"],
  [101, 90, 90, "unknown", null],
  [75, 0, 90, "unknown", null],
] as const)("폐기능 %d/%d/%d → %s %s", (ratio, fev1, fvc, stage, label) => {
  expect(judge({ test: "lungFunction", ratio, fev1, fvc }, man)).toMatchObject({ stage, label });
});

test.each([
  [4, 0, "normal", "우울 증상 없음"], [5, 0, "borderline", "가벼운 우울 증상"], [9, 0, "borderline", "가벼운 우울 증상"],
  [10, 0, "suspected", "중간 정도 우울증 의심"], [19, 0, "suspected", "중간 정도 우울증 의심"],
  [20, 0, "suspected", "심한 우울증 의심"], [1, 1, "suspected", "심한 우울증 의심"],
  [28, 0, "unknown", null], [0, 1, "unknown", null], [5, 4, "unknown", null], [5.5, 0, "unknown", null],
] as const)("우울증 총점 %d, 9번 %d → %s %s", (total, item9, stage, label) => {
  expect(judge({ test: "depression", total, item9 }, woman)).toMatchObject({ stage, label });
});

test("P5-2 109 안내는 20점 이상이거나 9번 문항이 1점 이상일 때", () => {
  expect(needsCrisisLine({ total: 19, item9: 0 })).toBe(false);
  expect(needsCrisisLine({ total: 20, item9: 0 })).toBe(true);
  expect(needsCrisisLine({ total: 1, item9: 1 })).toBe(true);
  expect(needsCrisisLine({ total: NaN, item9: 1 })).toBe(true);
});

test.each([
  [5, 5, "normal"], [6, 0, "suspected"], [0, 6, "suspected"], [46, 0, "unknown"], [-1, 0, "unknown"],
] as const)("조기정신증 %d/%d → %s", (frequency, distress, stage) => {
  expect(judge({ test: "psychosis", frequency, distress }, woman).stage).toBe(stage);
});

describe("소견 판정 (P10-1)", () => {
  // 코드의 표를 그대로 읽지 않고 정책 10장에서 다시 옮겨 적어, 한쪽만 바뀌면 실패하게 한다.
  const expected: Record<FindingTestId, Partial<Record<Stage, string[]>>> = {
    urineProtein: { normal: ["음성"], borderline: ["약양성"], suspected: ["양성(+1)", "양성(+2)", "양성(+3)", "양성(+4)"] },
    chestXray: { normal: ["정상"], borderline: ["비활동성 폐결핵"], suspected: ["질환 의심", "기타"], hold: ["사진 불량"] },
    oral: { normal: ["양호"], borderline: ["주의"], suspected: ["질환 의심", "치료 필요"] },
    hepatitisB: { normal: ["항체 있음"], borderline: ["항체 없음"], suspected: ["보유자 의심"], hold: ["판정보류"] },
    hepatitisC: { normal: ["항체 없음"], suspected: ["항체 있음"] },
    fallRisk: { normal: ["정상"], borderline: ["낙상 고위험자"] },
    dailyLiving: { normal: ["정상"], borderline: ["일상생활 도움 필요"] },
    urination: { normal: ["정상"], suspected: ["배뇨장애 의심"] },
    stomach: { normal: ["이상소견 없음 또는 위염"], borderline: ["양성질환", "기타"], suspected: ["위암 의심"] },
    stoolBlood: { normal: ["잠혈 없음"], suspected: ["잠혈 있음"] },
    colonoscopy: { normal: ["이상소견 없음"], borderline: ["대장용종", "기타"], suspected: ["대장암 의심"] },
    liver: { normal: ["간암 의심 소견 없음"], borderline: ["기타"], suspected: ["3개월 이내 추적검사", "간암 의심"] },
    breast: { normal: ["이상소견 없음", "양성질환"], suspected: ["유방암 의심"], hold: ["판정유보"] },
    cervix: { normal: ["이상소견 없음"], borderline: ["반응성 소견 및 감염성 질환", "비정형 세포 이상", "기타"], suspected: ["전구단계 의심", "자궁경부암 의심"] },
    lungCt: { normal: ["이상소견 없음"], borderline: ["양성 결절", "경계성 결절", "기타"], suspected: ["폐암 의심", "폐암 매우 의심"], hold: ["판독이 어려움"] },
  };
  const findingRows = (Object.keys(expected) as FindingTestId[]).flatMap((id) =>
    (Object.entries(expected[id]) as [Stage, string[]][]).flatMap(([stage, list]) =>
      list.map((finding) => [id, finding, stage] as const),
    ),
  );

  test.each(findingRows)("%s %s → %s", (id, finding, stage) => {
    expect(judge({ test: id, finding }, woman)).toMatchObject({ stage, label: finding });
  });

  test("코드에 있는 구분이 모두 위 표에 있다", () => {
    const inCode = Object.entries(FINDING_TESTS).flatMap(([id, { findings }]) =>
      Object.keys(findings).map((finding) => `${id} ${finding}`),
    );
    expect(inCode.sort()).toEqual(findingRows.map(([id, finding]) => `${id} ${finding}`).sort());
  });

  test("P10-3 표에 없는 구분은 정상으로 처리하지 않는다", () => {
    const missing: [FindingTestId, string][] = [["cervix", "저위험"], ["stomach", "위암"], ["oral", ""], ["oral", "constructor"], ["breast", " 양성질환"]];
    for (const [id, finding] of missing) {
      expect(judge({ test: id, finding }, woman).stage).toBe("unknown");
    }
  });
});

describe("P3-10 치료 중", () => {
  const treated: Subject = { sex: "female", treating: ["hypertension"] };

  test("치료하는 병을 재는 검사에만 붙인다", () => {
    expect(judge({ test: "bloodPressure", systolic: 145, diastolic: 85 }, treated).stage).toBe("treating");
    expect(judge({ test: "bloodPressure", systolic: 118, diastolic: 76 }, treated).stage).toBe("treating");
    expect(judge({ test: "glucose", value: 130 }, treated).stage).toBe("suspected");
  });

  test("빠른 진료 권장이 먼저다", () => {
    expect(judge({ test: "bloodPressure", systolic: 182, diastolic: 85 }, treated).stage).toBe("urgent");
  });

  test("확인할 수 없는 값을 덮지 않는다", () => {
    expect(judge({ test: "bloodPressure", systolic: -1, diastolic: 85 }, treated).stage).toBe("unknown");
  });
});

test("P10-2 시력은 판정하지 않는다", () => {
  expect(judge({ test: "vision", left: 0.1, right: 0.2 }, man).stage).toBeNull();
});

test("P3-2 판정한 결과에는 출처가 있고, 빠른 진료 권장에는 진료지침이 먼저 온다", () => {
  for (const [id, , value, stage, subject] of numberRows) {
    const { sources } = judge({ test: id, value }, subject);
    expect(sources.length).toBe(stage === "urgent" ? 2 : 1);
    expect(sources.every((source) => source in SOURCES)).toBe(true);
    if (stage === "urgent") expect(SOURCES[sources[0]].effectiveFrom).toBeNull();
  }
});

test("P3-12 당뇨병을 치료 중이면 LDL을 판정하지 않는다", () => {
  const diabetic: Subject = { sex: "male", treating: ["diabetes"] };
  for (const value of [90, 130, 160]) expect(judge({ test: "ldl", value }, diabetic).stage).toBeNull();
  expect(judge({ test: "ldl", value: -1 }, diabetic).stage).toBe("unknown");
  expect(judge({ test: "hdl", value: 70 }, diabetic).stage).toBe("normal");
  expect(judge({ test: "ldl", value: 160 }, { sex: "male", treating: ["dyslipidemia"] }).stage).toBe("treating");
});
