import "server-only";
import { NUMBER_TESTS, type Disease } from "@/data/criteria";
import type { Exam, Person } from "@/data/people";
import { needsCrisisLine } from "@/judgement/judge";
import { PRIVATE, toItem, type ExamItems, type Item } from "@/judgement/items";

/** 진료비 지원이 있는 질환의 검사(P6-1). */
const COST: Partial<Record<Item["test"], Disease>> = {
  bloodPressure: "hypertension",
  glucose: "diabetes",
  totalCholesterol: "dyslipidemia",
  hdl: "dyslipidemia",
  triglyceride: "dyslipidemia",
  ldl: "dyslipidemia",
  depression: "depression",
  psychosis: "psychosis",
  hepatitisC: "hepatitisC",
};
const DIABETES_FROM = NUMBER_TESTS.glucose.bands.find(({ stage }) => stage === "suspected")?.min ?? Infinity;

function isCovered({ test, stage, points }: Item, treating: readonly Disease[]) {
  const disease = COST[test];
  if (!disease || treating.includes(disease) || (stage !== "suspected" && stage !== "urgent")) return false;
  // 혈당이 너무 낮아 빠른 진료를 권하는 것은 당뇨병 의심이 아니다.
  return test !== "glucose" || (points?.[0] ?? 0) >= DIABETES_FROM;
}

export type Support = { status: "open" | "closed"; until: string; items: Item[] };

/** 가장 최근 검진에만 안내하고, 다음 해 3월 31일이 지나면 닫는다(P6-1, P6-2). */
export function supportOf(exam: Exam, items: Item[], today: string): Support | null {
  const covered = items.filter((item) => isCovered(item, exam.treating));
  if (!covered.length) return null;
  return { status: today <= `${exam.year + 1}-03-31` ? "open" : "closed", until: `${exam.year + 1}년 3월 31일`, items: covered };
}

export const examsOf = ({ sex, exams }: Person): ExamItems[] => exams.map(({ year, treating, results }) => ({ year, items: results.map((result) => toItem(result, { sex, treating })) }));

export function exampleResults(person: Person, asked: string | undefined, today: string) {
  const exams = examsOf(person);
  const years = exams.map(({ year }) => year);
  const lastYear = Math.max(...years);
  const year = years.find((known) => `${known}` === asked) ?? lastYear;
  const latest = year === lastYear;
  const exam = person.exams.find((it) => it.year === year)!;
  const all = exams.find((it) => it.year === year)!.items;
  const taken = new Set(all.map(({ test }) => test));
  const depression = exam.results.find((result) => result.test === "depression");

  return {
    exams,
    years,
    year,
    latest,
    /** 주소에 적힌 연도의 기록이 없어 최신 결과로 바꿨다(S4-15). */
    missing: asked !== undefined && asked !== `${year}`,
    items: all.filter(({ test }) => !PRIVATE.includes(test)),
    apart: all.filter(({ test }) => PRIVATE.includes(test)),
    crisis: latest && !!depression && needsCrisisLine(depression),
    support: latest ? supportOf(exam, all, today) : null,
    notTaken: latest ? lastTaken(exams, year).filter(({ item }) => !taken.has(item.test) && !PRIVATE.includes(item.test)) : [],
    next: latest ? nextCheckup(person, year, exam.advice) : null,
  };
}

/** 검사마다 이 연도보다 앞선 마지막 기록(S4-13). */
function lastTaken(exams: ExamItems[], before: number) {
  const last = new Map<Item["test"], { year: number; item: Item }>();
  for (const { year, items } of exams.filter((exam) => exam.year < before)) for (const item of items) last.set(item.test, { year, item });
  return [...last.values()];
}

/** S4-20 */
function nextCheckup({ birthYear, highRisk }: Person, year: number, advice: readonly string[]) {
  const notes = [
    year + 1 - birthYear >= 50 && `분변잠혈은 매년 받아요 (${year + 1}년)`,
    highRisk && year - birthYear >= 40 && "간암 검진은 6개월마다 받아요",
    advice.length > 0 && `함께 권한 것: ${advice.join(", ")}`,
  ].filter((note) => note !== false);
  return { year: year + 2, notes };
}
