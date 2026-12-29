import "server-only";

import type { TestResult } from "@/data/criteria";
import type { Person } from "@/data/people";

export type TestId = TestResult["test"];

type Rule = (person: Person, age: number, year: number) => boolean;

const everyone: Rule = () => true;
const women: Rule = (person) => person.sex === "female";
const ages =
  (...list: number[]): Rule =>
  (_person, age) =>
    list.includes(age);
const from =
  (min: number, max = Infinity): Rule =>
  (_person, age) =>
    age >= min && age <= max;
const all =
  (...rules: Rule[]): Rule =>
  (person, age, year) =>
    rules.every((rule) => rule(person, age, year));

const highRisk: Rule = (person) => person.highRisk;
const lipid: Rule = (person, age) => {
  const first = person.sex === "male" ? 24 : 40;
  return age >= first && (age - first) % 4 === 0;
};
const senior = ages(66, 70, 80);

const DEPRESSION_BANDS = [
  [35, 39],
  [40, 49],
  [50, 59],
  [60, 69],
  [70, 79],
];
const depression: Rule = (person, age, year) => {
  if (age >= 20 && age <= 34) return true;
  const band = DEPRESSION_BANDS.find(([min, max]) => age >= min && age <= max);
  if (!band) return false;
  return !person.exams.some(
    (exam) =>
      exam.year < year &&
      exam.year - person.birthYear >= band[0] &&
      exam.results.some((result) => result.test === "depression"),
  );
};

/** 2026년 대상 기준(정책 9장). 지난 연도에는 쓰지 않는다(P9-1). */
const RULES: Record<TestId, Rule> = {
  bmi: everyone,
  waist: everyone,
  bloodPressure: everyone,
  vision: everyone,
  hearing: everyone,
  chestXray: everyone,
  hemoglobin: everyone,
  glucose: everyone,
  ast: everyone,
  alt: everyone,
  ggt: everyone,
  creatinine: everyone,
  egfr: everyone,
  urineProtein: everyone,
  oral: everyone,
  totalCholesterol: lipid,
  hdl: lipid,
  triglyceride: lipid,
  ldl: lipid,
  hepatitisB: ages(40),
  hepatitisC: ages(56),
  boneDensity: all(women, ages(54, 60, 66)),
  lungFunction: ages(56, 66),
  depression,
  psychosis: from(20, 34),
  cognition: all(from(66), (_person, age) => age % 2 === 0),
  legFunction: senior,
  balanceEyesClosed: senior,
  balanceEyesOpen: senior,
  fallRisk: senior,
  dailyLiving: senior,
  urination: senior,
  plaque: ages(40),
  stomach: from(40),
  stoolBlood: from(50),
  // 분변잠혈이 있을 때만 이어지는 검사라 처음부터 대상인 사람은 없다.
  colonoscopy: () => false,
  liver: all(from(40), highRisk),
  breast: all(women, from(40)),
  cervix: all(women, from(20)),
  lungCt: all(from(54, 74), highRisk),
};

export function eligibleTests(person: Person, year: number): TestId[] {
  const age = year - person.birthYear;
  return (Object.keys(RULES) as TestId[]).filter((test) =>
    RULES[test](person, age, year),
  );
}
