import { FINDING_TESTS, NUMBER_TESTS, STAGES, type SourceId, type Stage, type TestResult } from "@/data/criteria";
import { judge, type Subject } from "./judge";

/** 판정까지 끝난 검사 하나. 어디에서 온 결과인지는 담지 않는다. */
export type Item = {
  test: TestResult["test"];
  name: string;
  value: string;
  unit?: string;
  stage: Stage | null;
  label: string | null;
  /** 그래프에 쓰는 수치. 혈압은 위와 아래 두 개이고, 수치로 나타낼 수 없는 검사에는 없다. */
  points?: number[];
  sources: SourceId[];
};

export type ExamItems = { year: number; items: Item[] };

export function toItem(result: TestResult, subject: Subject): Item {
  return { test: result.test, ...describe(result), ...judge(result, subject) };
}

/** 문항별 답은 화면에 보내지 않으므로 우울증은 총점만 쓴다(P5-3). */
function describe(result: TestResult): Pick<Item, "name" | "value" | "unit" | "points"> {
  switch (result.test) {
    case "bloodPressure":
      return { name: "혈압", value: `${result.systolic}/${result.diastolic}`, unit: "mmHg", points: [result.systolic, result.diastolic] };
    case "hearing": {
      const [left, right] = [result.left, result.right].map((ear) => (result.method === "tone" ? `${ear}dB` : `6개 중 ${ear}개`));
      return { name: "청력", value: `왼쪽 ${left}, 오른쪽 ${right}` };
    }
    case "vision":
      return { name: "시력", value: `왼쪽 ${result.left}, 오른쪽 ${result.right}` };
    case "lungFunction":
      return { name: "폐기능", value: `FEV1/FVC ${result.ratio}%, FEV1 ${result.fev1}%, FVC ${result.fvc}%` };
    case "depression":
      return { name: "우울증(PHQ-9)", value: `총점 ${result.total}점` };
    case "psychosis":
      return { name: "조기정신증(CAPE-15)", value: `빈도 ${result.frequency}점, 고통 ${result.distress}점` };
  }
  if ("finding" in result) return { name: FINDING_TESTS[result.test].name, value: result.finding };
  const { name, unit } = NUMBER_TESTS[result.test];
  return { name, value: `${result.value}`, unit: unit || undefined, points: [result.value] };
}

const TODO: Record<Stage, string> = {
  urgent: "되도록 빨리 진료받아 보세요. 증상이 있으면 119에 연락하세요.",
  suspected: "진료나 확인 검사를 받아 보세요.",
  hold: "검진기관에 재검사를 문의하세요.",
  unknown: "검진기관에 결과를 문의하세요.",
  noCriteria: "검진기관에 결과를 문의하세요.",
  borderline: "생활 관리를 하고 다시 확인해 보세요.",
  treating: "다니는 병원에서 계속 관리하세요.",
  normal: "다음 검진 시기를 확인하세요.",
};

const CANCER: readonly Item["test"][] = ["stomach", "stoolBlood", "colonoscopy", "liver", "breast", "cervix", "lungCt"];
/** 고시에 다음 검사나 시기가 있는 소견(P4-2, P4-3). */
const NEXT: Record<string, string> = {
  "잠혈 있음": "대장내시경으로 확인해 보세요.",
  "3개월 이내 추적검사": "3개월 안에 추적검사를 받아 보세요.",
  "경계성 결절": "6개월 뒤 추적검사를 받아 보세요.",
  "폐암 의심": "3개월 안에 추적검사를 받아 보세요.",
};

export function todoOf({ test, stage, label }: Item): string | undefined {
  if (!stage) return undefined;
  if (CANCER.includes(test)) {
    const next = NEXT[label ?? ""] ?? (stage === "borderline" ? "검진기관이 안내한 시기에 다시 확인해 보세요." : TODO[stage]);
    return stage === "suspected" ? `${next} 암으로 확인된 것은 아니에요.` : next;
  }
  if (test === "oral" && (stage === "suspected" || stage === "borderline")) return "치과에서 확인해 보세요.";
  return TODO[stage];
}

const MEANING: Record<Stage, string> = {
  urgent: "진료지침에서 빠른 확인을 권하는 범위예요. 병이 확정된 것은 아니에요.",
  suspected: "고시에서 진료나 확인 검사가 필요하다고 보는 범위예요. 병이 확정된 것은 아니에요.",
  hold: "이번 검사로는 판정하지 못했어요. 이상이 있다는 뜻은 아니에요.",
  unknown: "결과를 읽을 수 없어 판정하지 않았어요. 이상이 있다는 뜻은 아니에요.",
  noCriteria: "기준에 이 값에 해당하는 구간이 없어 판정하지 않았어요.",
  borderline: "정상 범위를 조금 벗어나 관리와 재확인이 필요한 범위예요.",
  treating: "이미 치료받고 있는 항목이에요.",
  normal: "기준에서 정한 정상 범위예요.",
};
export function meaningOf({ test, stage }: Pick<Item, "test" | "stage">) {
  if (!stage) return "고시에 판정 기준이 없어 값만 보여 드려요.";
  if (stage === "suspected" && CANCER.includes(test)) return "고시에서 확인 검사가 필요하다고 보는 소견이에요. 암으로 확인된 것은 아니에요.";
  return MEANING[stage];
}

/** 요약과 주소에 검사 이름을 쓰지 않고 따로 모아 보여 준다(P5-1). */
export const PRIVATE: readonly Item["test"][] = ["depression", "psychosis", "cognition", "hepatitisB", "hepatitisC"];

/** 유방과 자궁경부는 그림에 표시하지 않는다(S4-12). */
const ORGAN: Partial<Record<Item["test"], string>> = {
  bloodPressure: "심장",
  glucose: "췌장",
  ast: "간",
  alt: "간",
  ggt: "간",
  creatinine: "콩팥",
  egfr: "콩팥",
  urineProtein: "콩팥",
  liver: "간",
  chestXray: "폐",
  lungFunction: "폐",
  lungCt: "폐",
  stomach: "위",
  stoolBlood: "대장",
  colonoscopy: "대장",
  oral: "입",
  hearing: "귀",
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

/** 작은 추이에 쓴다. 혈압은 위 혈압만 그린다. */
export function pointsUntil(exams: ExamItems[], year: number, test: Item["test"]) {
  return exams
    .filter((exam) => exam.year <= year)
    .sort((a, b) => a.year - b.year)
    .flatMap((exam) => exam.items.filter((item) => item.test === test).flatMap((item) => item.points?.[0] ?? []));
}

/** 같은 단계면 바로 앞의 기록보다 나빠진 것이 먼저다(P4-1). */
export function byUrgency(exams: ExamItems[], year: number, items: Item[]) {
  const worse = ({ test, stage }: Item) => {
    const before = previous(exams, year, test)?.item.stage;
    return !!stage && !!before && urgency(stage) < urgency(before);
  };
  return [...items].sort((a, b) => urgency(a.stage) - urgency(b.stage) || Number(worse(b)) - Number(worse(a)));
}
