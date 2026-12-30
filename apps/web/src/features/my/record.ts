import { NUMBER_TESTS, type Disease, type NumberTestId, type Sex } from "@/data/criteria";
import { toItem, type ExamItems, type Item } from "@/judgement/items";

/** 내 결과를 두는 저장 공간의 이름. */
export const KEY = "bodylog.my";

export const BODY_FIELDS = ["bmi", "waist", "systolic", "diastolic"] as const;
export const BLOOD_FIELDS = ["hemoglobin", "glucose", "totalCholesterol", "hdl", "triglyceride", "ldl", "ast", "alt", "ggt", "creatinine", "egfr"] as const;
const FIELDS = [...BODY_FIELDS, ...BLOOD_FIELDS];
export type Field = (typeof FIELDS)[number];

export const TREATING = [
  { value: "hypertension", label: "고혈압" },
  { value: "diabetes", label: "당뇨병" },
  { value: "dyslipidemia", label: "이상지질혈증" },
] as const satisfies { value: Disease; label: string }[];
type Treating = (typeof TREATING)[number]["value"];

export type Exam = { year: number; treating: Treating[]; values: Partial<Record<Field, number>> };
export type Mine = { version: 1; sex: Sex; exams: Exam[] };

export function fieldOf(field: Field): { label: string; unit: string; digits?: number } {
  if (field === "systolic") return { label: "위 혈압 (수축기)", unit: "mmHg", digits: 0 };
  if (field === "diastolic") return { label: "아래 혈압 (이완기)", unit: "mmHg", digits: 0 };
  const test: { name: string; unit: string; digits?: number } = NUMBER_TESTS[field];
  return { label: test.name, unit: test.unit, digits: test.digits };
}

const toNumber = (text: string) => (/^\d{1,5}(\.\d+)?$/.test(text.trim()) ? Number(text) : NaN);

/** 결과지처럼 소수 첫째 자리로 반올림한다. 아직 적는 중이거나 단위가 다르면 null이다. */
export function bmiOf(height: string, weight: string) {
  const bmi = Math.round((toNumber(weight) / (toNumber(height) / 100) ** 2) * 10) / 10;
  return bmi >= 10 && bmi <= 100 ? bmi : null;
}

export function numberError(field: Field, value: number) {
  if (!Number.isFinite(value) || value <= 0) return "숫자로 적어 주세요";
  const { digits } = fieldOf(field);
  if (digits === undefined || Number(value.toFixed(digits)) === value) return undefined;
  return digits ? "소수 첫째 자리까지 적어 주세요" : "소수점 없이 적어 주세요";
}

function pressureError({ systolic, diastolic }: Exam["values"]): Errors {
  if (systolic === undefined && diastolic === undefined) return {};
  if (systolic === undefined) return { systolic: "위아래 혈압을 모두 적어 주세요" };
  if (diastolic === undefined) return { diastolic: "위아래 혈압을 모두 적어 주세요" };
  return systolic <= diastolic ? { systolic: "위 혈압이 아래보다 높아야 해요" } : {};
}

export type Errors = Partial<Record<Field | "sex" | "year" | "form", string>>;

const isSex = (value: unknown): value is Sex => value === "male" || value === "female";
const isYear = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 1900 && Number(value) <= 9999;

/** 적은 값을 읽는다. 하나라도 잘못됐으면 errors만 돌려준다(S12-7~S12-11). */
export function readForm(data: FormData): { errors: Errors } | { errors: null; sex: Sex; exam: Exam } {
  const errors: Errors = {};
  const values: Exam["values"] = {};
  const sex = data.get("sex");
  const year = Number(data.get("year"));
  if (!isSex(sex)) errors.sex = "성별을 골라 주세요";
  if (!isYear(year)) errors.year = "검진 연도를 골라 주세요";
  for (const field of FIELDS) {
    const text = String(data.get(field) ?? "").trim();
    if (!text) continue;
    const value = toNumber(text);
    const error = numberError(field, value);
    if (error) errors[field] = error;
    else values[field] = value;
  }
  if (!errors.systolic && !errors.diastolic) Object.assign(errors, pressureError(values));
  if (!Object.keys(errors).length && !Object.keys(values).length) errors.form = "수치를 하나 이상 적어 주세요";
  if (!isSex(sex) || Object.keys(errors).length) return { errors };
  const picked = data.getAll("treating");
  return { errors: null, sex, exam: { year, treating: TREATING.map(({ value }) => value).filter((value) => picked.includes(value)), values } };
}

/** 저장된 글자를 읽는다. 옛 버전이 남겼거나 바뀐 값일 수 있어 형식이 맞지 않으면 null이다(S12-14). */
export function parseMine(text: string): Mine | null {
  let saved: unknown;
  try {
    saved = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(saved) || saved.version !== 1 || !isSex(saved.sex) || !Array.isArray(saved.exams) || !saved.exams.length) return null;
  if (!saved.exams.every(isExam) || new Set(saved.exams.map((exam) => exam.year)).size !== saved.exams.length) return null;
  return { version: 1, sex: saved.sex, exams: saved.exams };
}

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);

function isExam(exam: unknown): exam is Exam {
  if (!isObject(exam) || !isYear(exam.year) || !Array.isArray(exam.treating) || !isObject(exam.values)) return false;
  const entries = Object.entries(exam.values);
  return (
    exam.treating.every((disease) => TREATING.some(({ value }) => value === disease)) &&
    entries.length > 0 &&
    entries.every(([field, value]) => FIELDS.includes(field as Field) && typeof value === "number" && !numberError(field as Field, value)) &&
    !Object.keys(pressureError(exam.values)).length
  );
}

/** 같은 연도는 하나만 둔다(S12-5). `replaced`는 연도를 고칠 때 사라질 원래 연도다. */
export function withExam(mine: Mine | null, sex: Sex, exam: Exam, replaced?: number): Mine {
  const others = (mine?.exams ?? []).filter(({ year }) => year !== exam.year && year !== replaced);
  return { version: 1, sex, exams: [...others, exam].sort((a, b) => a.year - b.year) };
}

/** 저장하지 않고 열 때마다 판정한다. 기준을 고쳐도 옛 판정이 남지 않는다. */
export function toExams({ sex, exams }: Mine): ExamItems[] {
  return exams.map(({ year, treating, values }) => {
    const subject = { sex, treating };
    const { systolic, diastolic } = values;
    const items: Item[] = [];
    if (systolic !== undefined && diastolic !== undefined) items.push(toItem({ test: "bloodPressure", systolic, diastolic }, subject));
    for (const field of FIELDS) {
      const value = values[field];
      if (value !== undefined && isNumberTest(field)) items.push(toItem({ test: field, value }, subject));
    }
    return { year, items };
  });
}

const isNumberTest = (field: Field): field is Field & NumberTestId => field !== "systolic" && field !== "diastolic";

export function koreanYear(now: Date) {
  return Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", year: "numeric" }).format(now));
}
