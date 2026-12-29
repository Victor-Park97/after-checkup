import { expect, test } from "vitest";
import { FRAME, xOf, yOf } from "./scale";

test("S5-5 빠진 연도만큼 간격을 띄운다", () => {
  const years = [2018, 2020, 2022, 2026];
  expect(xOf(2026, years) - xOf(2022, years)).toBeCloseTo(2 * (xOf(2020, years) - xOf(2018, years)));
});

test("S5-9 값이 모두 같으면 가운데에 놓는다", () => {
  const middle = (FRAME.top + FRAME.height - FRAME.bottom) / 2;
  expect(yOf(80, [80, 80])).toBe(middle);
});

test("큰 값이 위에 온다", () => {
  expect(yOf(140, [90, 140])).toBeLessThan(yOf(90, [90, 140]));
});
