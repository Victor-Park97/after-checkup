import {
  DEPRESSION,
  DIASTOLIC,
  FINDING_TESTS,
  NUMBER_TESTS,
  STAGES,
  SYSTOLIC,
  URGENT_BLOOD_PRESSURE,
  type Band,
  type Disease,
  type FindingTestId,
  type NumberCriteria,
  type NumberTestId,
  type Sex,
  type SourceId,
  type Stage,
} from "@/data/criteria";

export type TestResult =
  | { test: NumberTestId; value: number }
  | { test: FindingTestId; finding: string }
  | { test: "bloodPressure"; systolic: number; diastolic: number }
  | { test: "hearing"; method: "tone" | "whisper"; left: number; right: number }
  | { test: "lungFunction"; ratio: number; fev1: number; fvc: number }
  | { test: "depression"; total: number; item9: number }
  | { test: "psychosis"; frequency: number; distress: number }
  | { test: "vision"; left: number; right: number };

export type Subject = { sex: Sex; treating: readonly Disease[] };

export type Judgement = {
  /** null이면 판정하지 않고 값만 보여 준다(P10-2). */
  stage: Stage | null;
  /** 고시나 소견의 이름. 없으면 화면에서 단계 이름을 쓴다. */
  label: string | null;
  sources: SourceId[];
};

type Judged = Judgement & { disease?: Disease };

const UNKNOWN: Judged = { stage: "unknown", label: null, sources: [] };

export function judge(result: TestResult, subject: Subject): Judgement {
  const { disease, ...judgement } = judgeOnly(result, subject.sex);
  // 당뇨병이 있으면 LDL의 목표가 달라 일반 기준으로 나누지 않는다(P3-12).
  if (result.test === "ldl" && subject.treating.includes("diabetes") && judgement.stage !== "unknown") {
    return { stage: null, label: null, sources: [] };
  }
  const covered =
    judgement.stage === "suspected" ||
    judgement.stage === "borderline" ||
    judgement.stage === "normal";
  if (covered && disease && subject.treating.includes(disease)) {
    return { ...judgement, stage: "treating", label: null };
  }
  return judgement;
}

/** 109 안내가 필요한지(P5-2). 점수를 읽을 수 없을 때도 한쪽이라도 기준에 닿으면 안내한다. */
export function needsCrisisLine(score: { total: number; item9: number }) {
  return score.total >= 20 || score.item9 >= 1;
}

function judgeOnly(result: TestResult, sex: Sex): Judged {
  switch (result.test) {
    case "bloodPressure":
      return judgeBloodPressure(result.systolic, result.diastolic);
    case "hearing":
      return judgeHearing(result.method, result.left, result.right);
    case "lungFunction":
      return judgeLungFunction(result.ratio, result.fev1, result.fvc);
    case "depression":
      return judgeDepression(result.total, result.item9);
    case "psychosis":
      return judgePsychosis(result.frequency, result.distress);
    case "vision":
      return { stage: null, label: null, sources: [] };
  }
  if ("finding" in result) return judgeFinding(result.test, result.finding);
  return judgeNumber(NUMBER_TESTS[result.test], result.value, sex);
}

function judgeNumber(test: NumberCriteria, value: number, sex: Sex): Judged {
  const possible = test.possible ?? { above: 0 };
  if (!isReadable(value, test.digits) || !contains(possible, value)) {
    return UNKNOWN;
  }
  const { disease } = test;
  if (test.urgent && contains(test.urgent, value)) {
    return {
      stage: "urgent",
      label: null,
      sources: [test.urgent.source, test.source],
      disease,
    };
  }
  const bands = Array.isArray(test.bands) ? test.bands : test.bands[sex];
  const band = bands.find((item) => contains(item, value));
  return {
    stage: band?.stage ?? "noCriteria",
    label: band?.label ?? null,
    sources: [test.source],
    disease,
  };
}

function judgeFinding(id: FindingTestId, finding: string): Judged {
  const test = FINDING_TESTS[id];
  const findings: Record<string, Stage> = test.findings;
  if (!Object.hasOwn(findings, finding)) return { ...UNKNOWN, label: finding };
  return {
    stage: findings[finding],
    label: finding,
    sources: [test.source],
    disease: "disease" in test ? test.disease : undefined,
  };
}

function judgeBloodPressure(systolic: number, diastolic: number): Judged {
  const readable = isReadable(systolic, 0) && isReadable(diastolic, 0);
  if (!readable || diastolic <= 0 || systolic <= diastolic) return UNKNOWN;
  const disease = "hypertension";
  if (
    systolic >= URGENT_BLOOD_PRESSURE.systolic ||
    diastolic >= URGENT_BLOOD_PRESSURE.diastolic
  ) {
    return {
      stage: "urgent",
      label: null,
      sources: ["hypertension", "screeningTable"],
      disease,
    };
  }
  const found = [
    SYSTOLIC.find((band) => contains(band, systolic)),
    DIASTOLIC.find((band) => contains(band, diastolic)),
  ].map((band) => band?.stage ?? "noCriteria");
  return {
    stage: moreSerious(found[0], found[1]),
    label: null,
    sources: ["screeningTable"],
    disease,
  };
}

function judgeHearing(
  method: "tone" | "whisper",
  left: number,
  right: number,
): Judged {
  const ears = [left, right];
  // 순음청력은 0dB보다 작은 소리도 들을 수 있어 음수를 막지 않는다.
  const readable =
    method === "tone"
      ? ears.every((ear) => isReadable(ear))
      : ears.every((ear) => isScore(ear, 6));
  if (!readable) return UNKNOWN;
  const passed =
    method === "tone"
      ? ears.every((ear) => ear < 40)
      : ears.every((ear) => ear >= 3);
  return {
    stage: passed ? "normal" : "suspected",
    label: null,
    sources: ["screeningTable2"],
  };
}

function judgeLungFunction(ratio: number, fev1: number, fvc: number): Judged {
  const values = [ratio, fev1, fvc];
  if (!values.every((value) => isReadable(value) && value > 0) || ratio > 100) {
    return UNKNOWN;
  }
  const base = { sources: ["screeningTable2" as const], disease: "copd" as const };
  if (ratio < 70) {
    return { ...base, stage: "suspected", label: "만성폐쇄성폐질환 의심" };
  }
  if (fev1 < 80 || fvc < 80) {
    return { ...base, stage: "suspected", label: "기타 폐기능 이상" };
  }
  return { ...base, stage: "normal", label: null };
}

function judgeDepression(total: number, item9: number): Judged {
  if (!isScore(total, 27) || !isScore(item9, 3) || item9 > total) return UNKNOWN;
  // 9번 문항에 답이 있으면 총점이 낮아도 가장 높은 구간으로 본다.
  const score = item9 >= 1 ? 27 : total;
  const band = DEPRESSION.find((item) => contains(item, score));
  return {
    stage: band?.stage ?? "noCriteria",
    label: band?.label ?? null,
    sources: ["screeningTable2"],
    disease: "depression",
  };
}

function judgePsychosis(frequency: number, distress: number): Judged {
  if (!isScore(frequency, 45) || !isScore(distress, 45)) return UNKNOWN;
  const clear = frequency <= 5 && distress <= 5;
  return {
    stage: clear ? "normal" : "suspected",
    label: clear ? "특이소견 없음" : "전문의 진단 필요",
    sources: ["screeningTable2"],
    disease: "psychosis",
  };
}

function contains(band: Omit<Band, "stage" | "label">, value: number) {
  return (
    (band.min === undefined || value >= band.min) &&
    (band.max === undefined || value <= band.max) &&
    (band.above === undefined || value > band.above) &&
    (band.below === undefined || value < band.below)
  );
}

function isReadable(value: number, digits?: number) {
  if (!Number.isFinite(value)) return false;
  return digits === undefined || Number(value.toFixed(digits)) === value;
}

function isScore(value: number, max: number) {
  return isReadable(value, 0) && value >= 0 && value <= max;
}

function moreSerious(a: Stage, b: Stage) {
  return STAGES.indexOf(a) <= STAGES.indexOf(b) ? a : b;
}
