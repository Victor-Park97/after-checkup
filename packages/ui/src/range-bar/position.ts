export type Range = { from?: number; to?: number };

/**
 * 지금 구간 안에서 수치가 놓일 자리(0~1).
 * 한쪽이 열린 구간은 옆 구간의 너비를 빌려 쓰고, 그보다 벗어난 값은 끝에 붙인다(S5-6).
 */
export function placeInRange(ranges: Range[], current: number, value: number): number {
  const { from, to } = ranges[current];
  if (from === undefined && to === undefined) return 0.5;
  const beside = ranges[from === undefined ? current + 1 : current - 1];
  const borrowed = beside?.from !== undefined && beside.to !== undefined ? beside.to - beside.from : 0;
  const width = from !== undefined && to !== undefined ? to - from : borrowed || Math.abs(from ?? to ?? 1) || 1;
  const start = from ?? to! - width;
  return Math.min(0.9, Math.max(0.1, (value - start) / width || 0));
}
