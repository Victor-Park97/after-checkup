"use client";

import { STATUS, StatusBadge, type Status, type Tone } from "@bodylog/ui";
import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

export type BodyMark = {
  name: string;
  status: Status;
  x: number;
  y: number;
  /** 툴팁에 보여 줄 검사. 정상인 검사는 넣지 않는다. */
  tests?: { name: string; value: string; status: Status }[];
};

const VIEW = { x: 0, y: 12, width: 300, height: 284 };
const REACH = 16;
const TIP_MAX = 3;

const FIGURE = {
  male: {
    head: [150, 43, 20],
    body: "M150 70C170 70 186 71 194 82C205 98 213 130 213 160C213 172 198 172 197 161C196 143 191 128 184 115C183 132 177 146 177 162C177 174 179 182 178 194C177 220 173 248 171 276C170 287 156 287 155 276C154 250 153 222 150 198C147 222 146 250 145 276C144 287 130 287 129 276C127 248 123 220 122 194C121 182 123 174 123 162C123 146 117 132 116 115C109 128 104 143 103 161C102 172 87 172 87 160C87 130 95 98 106 82C114 71 130 70 150 70z",
  },
  female: {
    head: [150, 44, 19],
    body: "M150 71C165 71 176 72 183 83C193 99 202 130 204 159C204 169 192 170 190 160C187 143 182 127 175 114C172 126 167 134 167 146C167 158 177 167 177 182C177 204 172 232 169 254C168 266 168 270 167 277C166 287 155 287 154 277C153 250 152 224 150 200C148 224 147 250 146 277C145 287 134 287 133 277C132 270 132 266 131 254C128 232 123 204 123 182C123 167 133 158 133 146C133 134 128 126 125 114C118 127 113 143 110 160C108 170 96 169 96 159C98 130 107 99 117 83C124 72 135 71 150 71z",
  },
};
const HAIR = {
  male: "M129 44C126 20 141 20 150 20C160 20 174 21 171 44C169 40 168 37 166 34C156 37 143 36 135 33C132 37 131 40 129 44z",
  female:
    "M130 47C128 24 139 20 150 20C161 20 172 24 170 47C172 58 172 64 167 68C166 60 167 50 163 40C154 41 142 40 137 36C133 48 134 60 133 68C128 64 128 58 130 47z",
};
const FILL: Record<Tone, string> = { good: "fill-good", caution: "fill-caution", danger: "fill-danger", info: "fill-info", neutral: "fill-neutral" };
const LABEL_GAP = 40;

/** 확인할 부위만 이름을 붙인다. 왼쪽과 오른쪽에 번갈아 놓고 서로 겹치지 않게 내린다. */
export function placeLabels(marks: BodyMark[]) {
  const next = { left: 0, right: 0 };
  return marks
    .filter((m) => m.status !== "normal")
    .sort((a, b) => a.y - b.y)
    .map((mark, i) => {
      const side = i % 2 ? ("left" as const) : ("right" as const);
      const y = Math.max(mark.y, next[side]);
      next[side] = y + LABEL_GAP;
      return { mark, side, y };
    });
}

export function BodyFigure({ sex, marks }: { sex: keyof typeof FIGURE; marks: BodyMark[] }) {
  const { head, body } = FIGURE[sex];
  const labels = placeLabels(marks);
  const box = useRef<HTMLDivElement>(null);
  const tip = useId();
  const [open, setOpen] = useState<string | null>(null);
  const active = labels.find((l) => l.mark.name === open)?.mark;

  useEffect(() => {
    if (!open) return;
    const page = box.current?.ownerDocument;
    const close = (e: Event) => {
      const key = "key" in e ? e.key === "Escape" : !box.current?.contains(e.target as Node);
      if (key) setOpen(null);
    };
    page?.addEventListener("pointerdown", close);
    page?.addEventListener("keydown", close);
    return () => {
      page?.removeEventListener("pointerdown", close);
      page?.removeEventListener("keydown", close);
    };
  }, [open]);

  // 부위끼리 가까워 누르는 영역이 겹치므로 가장 가까운 점을 고른다.
  const pick = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = VIEW.x + ((e.clientX - rect.left) / rect.width) * VIEW.width;
    const y = VIEW.y + ((e.clientY - rect.top) / rect.height) * VIEW.height;
    const near = labels.map(({ mark }) => ({ name: mark.name, far: Math.hypot(mark.x - x, mark.y - y) })).sort((a, b) => a.far - b.far)[0];
    if (near && near.far <= REACH) setOpen(near.name);
    else if (e.type === "pointerdown") setOpen(null);
  };

  return (
    <div
      ref={box}
      className="relative aspect-[300/284] w-full"
      // 손가락을 떼면 leave가 바로 오므로 마우스일 때만 닫는다.
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(null)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
    >
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
        role="img"
        aria-label="부위별 결과. 같은 내용이 결과 목록에 있어요"
        onPointerMove={pick}
        onPointerDown={pick}
        className="size-full"
      >
        <defs>
          <linearGradient id="body-skin" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="var(--color-figure-shade)" />
            <stop offset="0.35" stopColor="var(--color-surface)" />
            <stop offset="0.65" stopColor="var(--color-surface)" />
            <stop offset="1" stopColor="var(--color-figure-shade)" />
          </linearGradient>
        </defs>
        <g fill="url(#body-skin)" strokeWidth="1.5" strokeLinejoin="round" className="stroke-figure-line">
          <path d="M142 56V73H158V56z" />
          <path d={body} />
          <path d="M143 60V74H157V60z" stroke="none" />
          <circle cx={head[0]} cy={head[1]} r={head[2]} />
          <path d={HAIR[sex]} className="fill-figure-line" stroke="none" />
        </g>
        {marks
          .filter((m) => m.status === "normal")
          .map((m) => (
            <circle key={m.name} cx={m.x} cy={m.y} r="3.5" strokeWidth="1.5" className="fill-good stroke-surface" />
          ))}
        {labels.map(({ mark, side, y }) => {
          const { label, tone } = STATUS[mark.status];
          const right = side === "right";
          const edge = right ? 226 : 74;
          return (
            <g key={mark.name}>
              <path
                d={`M${mark.x} ${mark.y}L${right ? edge - 14 : edge + 14} ${y}H${edge}`}
                fill="none"
                strokeWidth="1"
                className="stroke-border-input"
              />
              <circle cx={mark.x} cy={mark.y} r={open === mark.name ? 14 : 10} className={FILL[tone]} opacity="0.25" />
              <circle cx={mark.x} cy={mark.y} r="5" strokeWidth="2" className={`${FILL[tone]} stroke-surface`} />
              <text x={right ? edge + 5 : edge - 5} y={y - 1} textAnchor={right ? "start" : "end"} fontSize="14" className="fill-text font-bold">
                {mark.name}
              </text>
              <text
                x={right ? edge + 5 : edge - 5}
                y={y + 14}
                textAnchor={right ? "start" : "end"}
                fontSize="11"
                className={`font-medium ${FILL[tone]}`}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      {labels.map(({ mark, side, y }) => (
        <button
          key={mark.name}
          type="button"
          aria-label={`${mark.name}, ${STATUS[mark.status].label}`}
          aria-expanded={open === mark.name}
          aria-describedby={open === mark.name ? tip : undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(mark.name)}
          onFocus={() => setOpen(mark.name)}
          onClick={() => setOpen(mark.name)}
          className={`absolute h-[12.5%] w-[24%] cursor-pointer rounded-small ${side === "right" ? "right-0" : "left-0"}`}
          style={{ top: `${((y - 17 - VIEW.y) / VIEW.height) * 100}%` }}
        />
      ))}
      {active && <Tip id={tip} mark={active} />}
    </div>
  );
}

function Tip({ id, mark }: { id: string; mark: BodyMark }) {
  const tests = mark.tests ?? [];
  const at = ((mark.y - VIEW.y) / VIEW.height) * 100;
  const gap = "1.25rem";
  return (
    <div
      id={id}
      role="tooltip"
      className="absolute z-10 flex w-[15rem] flex-col gap-2 rounded-control bg-surface p-4 shadow-float"
      style={{
        left: `clamp(0px, calc(${(mark.x / VIEW.width) * 100}% - 7.5rem), calc(100% - 15rem))`,
        ...(at < 45 ? { top: `calc(${at}% + ${gap})` } : { bottom: `calc(${100 - at}% + ${gap})` }),
      }}
    >
      <span className="font-bold">{mark.name}</span>
      {tests.slice(0, TIP_MAX).map((t) => (
        <span key={t.name} className="flex flex-col">
          <span className="flex items-center justify-between gap-2 text-caption">
            <span className="text-text-sub">{t.name}</span>
            <StatusBadge status={t.status} />
          </span>
          <span className="font-bold tabular-nums">{t.value}</span>
        </span>
      ))}
      {tests.length > TIP_MAX && <span className="text-caption text-text-sub">외 {tests.length - TIP_MAX}개</span>}
    </div>
  );
}
