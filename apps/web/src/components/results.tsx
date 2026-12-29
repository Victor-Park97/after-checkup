import { CardList, ResultRow, STATUS, TallyBar } from "@bodylog/ui";
import Link from "next/link";
import type { Stage } from "@/data/criteria";
import { organOf, pointsUntil, previous, todoOf, urgency, type ExamItems, type Item } from "@/judgement/items";
import { BodyFigure, type BodyMark } from "./body-figure";

const count = (items: Item[], ...stages: Stage[]) => items.filter(({ stage }) => stage && stages.includes(stage)).length;

const isConcern = ({ stage }: Item) => !!stage && stage !== "normal" && stage !== "treating";

/** 한 줄 요약(S4-2~S4-8). `apart`는 따로 보는 결과다. 판정한 항목이 없으면 null이다. */
export function headline(items: Item[], apart: Item[] = []): string | null {
  const urgent = count(items, "urgent");
  if (urgent) return `빨리 진료받아 볼 항목이 ${urgent}개 있어요`;
  const suspected = count(items, "suspected");
  if (suspected) return `진료가 필요한 항목이 ${suspected}개 있어요`;
  if (count(apart, "urgent", "suspected") || (apart.some(isConcern) && !items.some(isConcern))) return "따로 확인할 결과가 있어요";
  const again = count(items, "hold", "unknown", "noCriteria");
  if (again) return `다시 확인할 항목이 ${again}개 있어요`;
  const borderline = count(items, "borderline");
  if (borderline) return `관리하면 좋은 항목이 ${borderline}개 있어요`;
  if (count(items, "treating")) return "치료 중인 항목을 계속 관리해 주세요";
  return count(items, "normal") ? "검사한 항목은 모두 정상 범위예요" : null;
}

export function StageTally({ items }: { items: Item[] }) {
  return (
    <TallyBar
      items={[
        { label: "진료", count: count(items, "urgent", "suspected"), tone: "danger" },
        { label: "다시 확인", count: count(items, "hold", "unknown", "noCriteria"), tone: "neutral" },
        { label: "관리", count: count(items, "borderline"), tone: "caution" },
        { label: "치료 중", count: count(items, "treating"), tone: "info" },
        { label: "정상", count: count(items, "normal"), tone: "good" },
      ]}
    />
  );
}

const PLACE: Record<string, { x: number; y: number }> = {
  심장: { x: 157, y: 102 },
  췌장: { x: 154, y: 142 },
  간: { x: 140, y: 128 },
  폐: { x: 138, y: 98 },
  위: { x: 160, y: 132 },
  대장: { x: 150, y: 174 },
  입: { x: 150, y: 52 },
  귀: { x: 131, y: 43 },
  콩팥: { x: 138, y: 152 },
};

export const valueText = ({ value, unit }: Item) => [value, unit].filter(Boolean).join(" ");

/** 한 부위에 여러 검사가 있으면 가장 급한 단계의 색을 쓴다(S4-11). */
export function toMarks(items: Item[]): BodyMark[] {
  const marks = new Map<string, BodyMark>();
  for (const item of [...items].sort((a, b) => urgency(a.stage) - urgency(b.stage))) {
    const { test, name, stage } = item;
    const organ = organOf(test);
    if (!organ || !stage) continue;
    const mark = marks.get(organ) ?? { name: organ, status: stage, ...PLACE[organ], tests: [] };
    if (stage !== "normal") mark.tests?.push({ name, value: valueText(item), status: stage });
    marks.set(organ, mark);
  }
  return [...marks.values()];
}

export function ResultFigure({ sex, items }: { sex: "male" | "female"; items: Item[] }) {
  return (
    <div className="mx-auto w-full max-w-figure">
      <BodyFigure sex={sex} marks={toMarks(items)} />
    </div>
  );
}

/** 바로 앞의 기록과 단계를 비교한다. 숫자가 올랐다고 나빠졌다고 말하지 않는다(P4-5). */
export function changeText(exams: ExamItems[], year: number, { test, stage }: Item) {
  const before = previous(exams, year, test);
  if (!before?.item.stage || !stage) return undefined;
  if (before.item.stage === stage) return `${before.year}년과 같은 단계예요`;
  return `${before.year}년 ${STATUS[before.item.stage].label} → ${STATUS[stage].label}`;
}

/** 당뇨병을 치료 중이면 LDL을 판정하지 않는다(P3-12). */
const OTHER_GOAL = "기준이 다를 수 있어요. 다니는 병원에 확인하세요";

export function ResultRows({ exams, year, items, todo, hrefOf }: { exams: ExamItems[]; year: number; items: Item[]; todo: boolean; hrefOf?: (item: Item) => string }) {
  return (
    <CardList>
      {items.map((item) => (
        <ResultRow
          key={item.test}
          name={item.name}
          value={item.value}
          unit={item.unit}
          detail={item.test === "ldl" && !item.stage ? OTHER_GOAL : item.label === item.value ? undefined : (item.label ?? undefined)}
          status={item.stage ?? undefined}
          change={changeText(exams, year, item)}
          todo={todo ? todoOf(item) : undefined}
          trend={pointsUntil(exams, year, item.test)}
          href={hrefOf?.(item)}
          as={Link}
        />
      ))}
    </CardList>
  );
}
