import "server-only";
import { FINDING_TESTS, NUMBER_TESTS, type NumberTestId } from "@/data/criteria";
import type { Person } from "@/data/people";
import { PRIVATE, type Item } from "@/judgement/items";
import { bandsOf } from "@/judgement/judge";
import { examsOf } from "./example-results";

const OTHERS: Item["test"][] = ["bloodPressure", "vision", "hearing", "lungFunction"];
const isTest = (name: string): name is Item["test"] => Object.hasOwn(NUMBER_TESTS, name) || Object.hasOwn(FINDING_TESTS, name) || OTHERS.some((it) => it === name);
const isNumberTest = (test: Item["test"]): test is NumberTestId => Object.hasOwn(NUMBER_TESTS, test);
/** 일반검진은 2년마다 받는다. 그사이 빠진 해를 기록 없음으로 채운다. */
const EVERY = 2;

export function exampleItem(person: Person, name: string, asked: string | undefined) {
  // 민감한 검사는 없는 검사와 똑같이 답해, 이 인물이 받았는지도 알리지 않는다(S5-1).
  if (!isTest(name) || PRIVATE.includes(name)) return { kind: "unknown" as const };
  const exams = examsOf(person);
  const records = exams.flatMap(({ year, items }) => items.filter(({ test }) => test === name).map((item) => ({ year, item })));
  if (!records.length) return { kind: "never" as const };

  const lastYear = Math.max(...exams.map(({ year }) => year));
  const year = exams.find((exam) => `${exam.year}` === asked)?.year ?? lastYear;
  const item = records.find((record) => record.year === year)?.item;
  if (!item) return { kind: "skipped" as const, year, years: records.map((record) => record.year) };

  const years = new Set(records.map((record) => record.year));
  for (let at = records[0].year; at < records[records.length - 1].year; at += EVERY) years.add(at);
  return {
    kind: "ok" as const,
    year,
    latest: year === lastYear,
    item,
    range: rangeOf(item, person),
    history: [...years].sort((a, b) => a - b).map((at) => ({ year: at, item: records.find((record) => record.year === at)?.item ?? null })),
  };
}

function rangeOf({ test, stage, points }: Item, { sex }: Person) {
  if (!isNumberTest(test) || !points || !stage || !["suspected", "borderline", "normal"].includes(stage)) return null;
  const found = bandsOf(test, points[0], sex);
  return found && { ...found, value: points[0] };
}
