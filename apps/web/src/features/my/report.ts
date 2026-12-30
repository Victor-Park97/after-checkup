import type { Sex } from "@/data/criteria";
import { BLOOD_FIELDS, BODY_FIELDS, numberError, type Field } from "./record";

/** PDF에서 꺼낸 글자 조각. 왼쪽 위가 0이고 `y`는 글자의 밑선이다. */
export type Piece = { x: number; y: number; width: number; height: number; text: string };
export type Report = { sex?: Sex; year?: number; values: Partial<Record<Field, number>> };

/** 결과지마다 다른 이름. `skip`은 이름이 비슷하지만 다른 검사라 그 숫자를 쓰면 안 된다. */
const NAMES: Record<Field | "pressure" | "skip", string[]> = {
  bmi: ["체질량지수", "BMI"],
  waist: ["허리둘레", "복부둘레"],
  systolic: ["수축기혈압", "수축기", "최고혈압", "Systolic"],
  diastolic: ["이완기혈압", "이완기", "최저혈압", "Diastolic"],
  pressure: ["혈압(수축기/이완기)", "혈압(최고/최저)", "수축기/이완기", "최고/최저", "혈압", "Blood pressure"],
  hemoglobin: ["혈색소", "헤모글로빈", "Hemoglobin", "Hgb", "Hb"],
  glucose: ["공복혈당", "공복시혈당", "식전혈당", "혈당(공복)", "혈당(식전)", "Fasting glucose", "FBS"],
  totalCholesterol: ["총콜레스테롤", "Total cholesterol", "T-cholesterol", "T.cholesterol"],
  hdl: ["고밀도콜레스테롤", "고밀도지단백", "HDL"],
  triglyceride: ["중성지방", "트리글리세라이드", "트리글리세리드", "Triglycerides", "Triglyceride"],
  ldl: ["저밀도콜레스테롤", "저밀도지단백", "LDL"],
  ast: ["에이에스티", "AST", "SGOT", "GOT"],
  alt: ["에이엘티", "ALT", "SGPT", "GPT"],
  ggt: ["감마지티피", "감마GTP", "감마-GTP", "γGTP", "γ-GTP", "γ-GT", "r-GTP", "rGTP", "GGTP", "GGT"],
  creatinine: ["크레아티닌", "Creatinine"],
  egfr: ["신사구체여과율", "사구체여과율", "e-GFR", "eGFR", "GFR"],
  skip: [
    ...["당화혈색소", "HbA1c", "헤모글로빈A1c", "평균혈색소", "평균적혈구혈색소", "평균적혈구헤모글로빈", "Mean corpuscular hemoglobin"],
    ...["식후혈당", "공복혈당장애", "고중성지방", "고콜레스테롤", "낮은고밀도콜레스테롤", "비HDL", "non-HDL", "초저밀도", "안압"],
    ...["요크레아티닌", "요중크레아티닌", "소변크레아티닌", "크레아티닌청소율", "크레아티닌제거율", "Creatinine clearance", "Urine creatinine"],
  ],
};

/** 다른 칸을 값으로 잘못 읽었는지 거르는 데만 쓴다. 의학 기준이 아니다. */
const POSSIBLE: Record<Field, [min: number, max: number]> = {
  bmi: [10, 80],
  waist: [40, 200],
  systolic: [60, 260],
  diastolic: [30, 160],
  hemoglobin: [3, 25],
  glucose: [20, 1000],
  totalCholesterol: [50, 1000],
  hdl: [5, 200],
  triglyceride: [10, 5000],
  ldl: [5, 700],
  ast: [1, 10000],
  alt: [1, 10000],
  ggt: [1, 10000],
  creatinine: [0.1, 30],
  egfr: [1, 200],
};

type Name = keyof typeof NAMES;
type Line = { y: number; height: number; text: string; /** 글자마다의 가로 위치 */ at: number[] };
/** 이름 하나와 그 값이 있을 수 있는 가로 범위 */
type Label = { name: Name; line: Line; from: number; to: number };

const squeeze = (text: string) => text.replace(/\s/g, "").toLowerCase();
const loose = (name: string) => [...squeeze(name)].map((letter) => letter.replace(/[.()/-]/, "\\$&")).join("\\s*");
const NAME_OF = new Map(Object.entries(NAMES).flatMap(([name, aliases]) => aliases.map((alias) => [squeeze(alias), name as Name])));
/** 긴 이름부터 맞춰야 "공복혈당장애"를 "공복혈당"으로 읽지 않는다. */
const NAME = new RegExp(`(?<![a-z])(?:${[...NAME_OF.keys()].sort((a, b) => b.length - a.length).map(loose).join("|")})(?![a-z])`, "gi");

const NUMBER = /(?<![\d.,a-z])(?:\d{1,3}(?:,\d{3})+|\d{1,5})(?:\.\d+)?(?![\d,]|\.\d)/gi;
const LIMIT_BEFORE = /(?:[~<>≤≥=/–—-]|미만|이상|이하|초과)\s*$/;
const LIMIT_AFTER = /^\s*(?:[~<>≤≥/–—-]|미만|이상|이하|초과|\.(?!\d)|m[²2㎡]|㎡|시간|차|세|년)/;
const PRESSURE = /(?<![\d./~-])(\d{2,3})\s*\/\s*(\d{2,3})(?![\d./~-])/g;
/** 머리글. 차례로 이전 결과, 참고치, 연도, 이번 결과 */
const COLUMN = /((?:이전|과거|전회|직전|지난)\s*(?:검사|검진)?\s*(?:결과|수치)?)|((?:참고|기준|정상)\s*(?:치|범위|값|수치))|(20\d\d)\s*(?:년|[./-]\s*\d)|((?:현재|금회|금번|이번)\s*(?:검사|검진)?\s*(?:결과|수치)?|(?:검사|검진|측정)?\s*(?:결과|측정)\s*(?:치|값|수치)?)/g;
/** 이보다 길면 표의 머리글이 아니라 안내문이다. */
const HEADER_LENGTH = 45;

/** 표의 칸과 글자가 흩어져 있어 밑선이 비슷한 조각을 왼쪽부터 이어 붙인다. */
function toLines(pieces: Piece[]): Line[] {
  const rows: Piece[][] = [];
  for (const piece of pieces.filter(({ text }) => text.trim()).sort((a, b) => a.y - b.y || a.x - b.x)) {
    const row = rows.at(-1);
    if (row && piece.y - row[0].y <= Math.max(piece.height, row[0].height) * 0.3) row.push(piece);
    else rows.push([piece]);
  }
  return rows.map((row) => {
    let text = "";
    const at: number[] = [];
    let last: Piece | undefined;
    for (const piece of row.sort((a, b) => a.x - b.x)) {
      // 굵게 보이려고 같은 글자를 겹쳐 찍은 파일이 있다. 그대로 이으면 98이 9898이 된다.
      if (last && last.text === piece.text && piece.x - last.x < 1.5) continue;
      if (last && piece.x - (last.x + last.width) > piece.height * 0.2) {
        text += " ";
        at.push(piece.x);
      }
      const letters = piece.text.replace(/[ɣᵞϒ]/g, "γ");
      for (let i = 0; i < letters.length; i++) at.push(piece.x + (piece.width * i) / letters.length);
      text += letters;
      last = piece;
    }
    return { y: row[0].y, height: Math.max(...row.map(({ height }) => height)), text, at };
  });
}

const middle = (line: Line, start: number, length: number) => (line.at[start] + line.at[start + length - 1]) / 2;

/** 이전 결과나 참고치 열에 있는지 가장 가까운 머리글로 가른다. 연도가 여럿이면 가장 최근만 이번 결과다. */
function isOldOrLimit(lines: Line[], label: Line, x: number) {
  for (const line of lines.filter(({ y }) => y < label.y).reverse()) {
    if (squeeze(line.text).length > HEADER_LENGTH) continue;
    const columns = [...line.text.matchAll(COLUMN)].map((hit) => ({ x: middle(line, hit.index, hit[0].length), old: Boolean(hit[1] || hit[2]), year: Number(hit[3] ?? 0) }));
    const years = columns.map(({ year }) => year).filter(Boolean);
    const isHeader = new Set(years).size > 1 || (columns.some(({ old }) => old) && columns.some(({ old }) => !old));
    if (!isHeader) continue;
    const near = columns.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
    return near.old || (near.year > 0 && near.year < Math.max(...years));
  }
  return false;
}

function labelsIn(line: Line): Label[] {
  const hits = [...line.text.matchAll(NAME)].map((hit) => ({ name: NAME_OF.get(squeeze(hit[0]))!, start: hit.index, end: hit.index + hit[0].length }));
  return hits.map(({ name, end }, i) => {
    const next = hits.slice(i + 1).find((hit) => hit.name !== name);
    return { name, line, from: line.at[end - 1], to: next ? line.at[next.start] : Infinity };
  });
}

/**
 * 이름의 오른쪽, 다음 이름 전까지에서 `pattern`을 찾는다. 이름과 값의 높이가 조금 어긋난 표가 있어 가까운 줄까지 본다.
 * 줄이 촘촘하면 이웃 검사의 값이 걸리므로, 값에서 더 가까운 이름이 있으면 그 이름의 것으로 본다.
 */
function findBeside(lines: Line[], labels: Label[], { line: own, from, to }: Label, pattern: RegExp, isValue: (hit: RegExpExecArray, line: Line) => boolean) {
  const distance = (line: Line) => Math.abs(line.y - own.y);
  for (const line of lines.filter((line) => distance(line) <= own.height * 0.75).sort((a, b) => distance(a) - distance(b))) {
    const hits = [...line.text.matchAll(pattern)].filter((hit) => {
      const x = line.at[hit.index];
      const isNearest = labels.every((label) => label.line === own || x <= label.from || x >= label.to || Math.abs(line.y - label.line.y) > distance(line));
      return x > from && x < to && isNearest && isValue(hit, line) && !isOldOrLimit(lines, own, middle(line, hit.index, hit[0].length));
    });
    if (hits.length) return hits;
  }
  return [];
}

const isMeasured = ({ 0: found, index }: RegExpExecArray, { text }: Line) => !LIMIT_BEFORE.test(text.slice(0, index)) && !LIMIT_AFTER.test(text.slice(index + found.length));

const isPossible = (field: Field, value: number) => value >= POSSIBLE[field][0] && value <= POSSIBLE[field][1] && !numberError(field, value);

const only = <T>(values: Iterable<T>) => {
  const [first, ...others] = new Set(values);
  return others.length ? undefined : first;
};

/** 글자와 위치만으로 결과지를 읽는다. 어느 값인지 분명하지 않으면 넣지 않는다(P8-17, S12-27). */
export function readReport(pages: Piece[][]): Report {
  const found = new Map<Field, Set<number>>();
  const pressures = new Set<string>();
  const add = (field: Field, value: number) => isPossible(field, value) && found.set(field, (found.get(field) ?? new Set()).add(value));

  const documentLines = pages.map(toLines);
  for (const lines of documentLines) {
    const labels = lines.flatMap(labelsIn);
    for (const label of labels) {
      const { name } = label;
      if (name === "skip") continue;
      if (name === "pressure") for (const [, high, low] of findBeside(lines, labels, label, PRESSURE, () => true)) pressures.add(`${high}/${low}`);
      else for (const [text] of findBeside(lines, labels, label, NUMBER, isMeasured)) add(name, Number(text.replaceAll(",", "")));
    }
  }
  for (const pressure of pressures) {
    const [high, low] = pressure.split("/").map(Number);
    add("systolic", high);
    add("diastolic", low);
  }

  const values: Report["values"] = {};
  for (const field of [...BODY_FIELDS, ...BLOOD_FIELDS]) {
    const value = only(found.get(field) ?? []);
    if (value !== undefined) values[field] = value;
  }
  // 하나만 읽었거나 위아래가 뒤바뀌었으면 둘 다 믿지 않는다.
  if (!(values.systolic! > values.diastolic!)) {
    delete values.systolic;
    delete values.diastolic;
  }
  const texts = documentLines.flat().map(({ text }) => text);
  return { sex: only(texts.flatMap(sexIn)), year: only(texts.flatMap(yearIn)), values };
}

function sexIn(text: string): Sex[] {
  const hit = /성\s*별\s*(?:\/\s*(?:나이|연령)\s*)?:?\s*(남|여)(?!\s*(?:자|성)?\s*[/·,(]?\s*[남여])/.exec(text);
  return hit ? [hit[1] === "남" ? "male" : "female"] : [];
}

function yearIn(text: string): number[] {
  const hit = /(?:검진|검사|수검)\s*(?:일\s*자|일|날\s*짜)\s*:?\s*(20\d\d\s*[./년-].*)/.exec(text);
  const years = [...(hit?.[1].matchAll(/(20\d\d)\s*[./년-]\s*\d/g) ?? [])].map(([, year]) => Number(year));
  return years.length ? [Math.max(...years)] : [];
}
