import { expect, test } from "vitest";
import { placeInRange } from "./position";

const glucose = [{ to: 100 }, { from: 100, to: 126 }, { from: 126 }];

test("구간 안에서는 실제 비율대로 놓는다", () => {
  expect(placeInRange(glucose, 1, 113)).toBeCloseTo(0.5);
});

test("범위를 벗어난 값은 구간의 끝에 붙인다", () => {
  expect(placeInRange(glucose, 2, 900)).toBe(0.9);
  expect(placeInRange(glucose, 0, 1)).toBe(0.1);
});

test("경계값도 판정한 구간을 벗어나지 않는다", () => {
  expect(placeInRange(glucose, 1, 100)).toBe(0.1);
  expect(placeInRange(glucose, 2, 126)).toBe(0.1);
});

test("구간이 하나거나 둘이어도 숫자가 나온다", () => {
  expect(placeInRange([{}], 0, 5)).toBe(0.5);
  for (const [i, v] of [[0, 30], [1, 80]]) {
    const at = placeInRange([{ to: 60 }, { from: 60 }], i, v);
    expect(at).toBeGreaterThanOrEqual(0.1);
    expect(at).toBeLessThanOrEqual(0.9);
  }
  expect(placeInRange([{ to: 0 }, { from: 0 }], 1, 0)).toBe(0.1);
});
