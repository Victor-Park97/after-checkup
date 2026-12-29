export const FRAME = { width: 320, height: 172, left: 32, right: 32, top: 32, bottom: 58 };

/** 실제 연도 간격대로 놓는다(S5-5). */
export function xOf(year: number, years: number[]): number {
  const first = years[0];
  const last = years[years.length - 1];
  const inner = FRAME.width - FRAME.left - FRAME.right;
  return last === first ? FRAME.width / 2 : FRAME.left + ((year - first) / (last - first)) * inner;
}

/** 값이 모두 같으면 가운데 수평선이 되게 한다(S5-9). */
export function yOf(value: number, all: number[]): number {
  const min = Math.min(...all);
  const max = Math.max(...all);
  const inner = FRAME.height - FRAME.top - FRAME.bottom;
  return max === min ? FRAME.top + inner / 2 : FRAME.top + inner - ((value - min) / (max - min)) * inner;
}
