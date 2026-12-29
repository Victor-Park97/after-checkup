import { NUMBER_TESTS, STAGES, type NumberTestId, type SourceId, type Stage, type TestResult } from "@/data/criteria";
import { judge, type Subject } from "./judge";

/** 판정까지 끝난 검사 하나. 어디에서 온 결과인지는 담지 않는다. */
export type Item = {
  test: TestResult["test"];
  name: string;
  value: string;
  unit?: string;
  stage: Stage | null;
  label: string | null;
  /** 추이에 쓰는 수치. 혈압은 위 혈압이다. */
  point: number;
  sources: SourceId[];
};

export type ExamItems = { year: number; items: Item[] };

export type MeasuredResult = Extract<TestResult, { test: NumberTestId | "bloodPressure" }>;

export function toItem(result: MeasuredResult, subject: Subject): Item {
  const judgement = judge(result, subject);
  if (result.test === "bloodPressure") {
    const { systolic, diastolic } = result;
    return { ...judgement, test: result.test, name: "혈압", value: `${systolic}/${diastolic}`, unit: "mmHg", point: systolic };
  }
  const { name, unit } = NUMBER_TESTS[result.test];
  return { ...judgement, test: result.test, name, value: `${result.value}`, unit, point: result.value };
}

export const TODO: Record<Stage, string> = {
  urgent: "되도록 빨리 진료받아 보세요. 증상이 있으면 119에 연락하세요.",
  suspected: "진료나 확인 검사를 받아 보세요.",
  hold: "검진기관에 재검사를 문의하세요.",
  unknown: "검진기관에 결과를 문의하세요.",
  noCriteria: "검진기관에 결과를 문의하세요.",
  borderline: "생활 관리를 하고 다시 확인해 보세요.",
  treating: "다니는 병원에서 계속 관리하세요.",
  normal: "다음 검진 시기를 확인하세요.",
};

const ORGAN: Partial<Record<Item["test"], string>> = {
  bloodPressure: "심장",
  glucose: "췌장",
  ast: "간",
  alt: "간",
  ggt: "간",
  creatinine: "콩팥",
  egfr: "콩팥",
};
export const organOf = (test: Item["test"]) => ORGAN[test];

/** 급한 것이 앞이다(P4-1). 판정하지 않은 값은 맨 뒤에 둔다. */
export const urgency = (stage: Stage | null) => (stage ? STAGES.indexOf(stage) : STAGES.length);

/** 바로 앞의 기록. 검진을 건너뛰었으면 2년 전이 아닐 수 있다(S4-16). */
export function previous(exams: ExamItems[], year: number, test: Item["test"]) {
  return exams
    .filter((exam) => exam.year < year)
    .sort((a, b) => b.year - a.year)
    .flatMap((exam) => exam.items.filter((item) => item.test === test).map((item) => ({ year: exam.year, item })))
    .at(0);
}

export function pointsUntil(exams: ExamItems[], year: number, test: Item["test"]) {
  return exams
    .filter((exam) => exam.year <= year)
    .sort((a, b) => a.year - b.year)
    .flatMap((exam) => exam.items.filter((item) => item.test === test).map((item) => item.point));
}

/** 같은 단계면 바로 앞의 기록보다 나빠진 것이 먼저다(P4-1). */
export function byUrgency(exams: ExamItems[], year: number, items: Item[]) {
  const worse = ({ test, stage }: Item) => {
    const before = previous(exams, year, test)?.item.stage;
    return !!stage && !!before && urgency(stage) < urgency(before);
  };
  return [...items].sort((a, b) => urgency(a.stage) - urgency(b.stage) || Number(worse(b)) - Number(worse(a)));
}
