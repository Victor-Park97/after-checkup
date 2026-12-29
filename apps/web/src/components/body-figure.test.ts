import { expect, test } from "vitest";
import { placeLabels, type BodyMark } from "./body-figure";

const at = (y: number, status: BodyMark["status"] = "suspected"): BodyMark => ({ name: `${y}`, status, x: 150, y });

test("정상 부위에는 이름을 붙이지 않는다", () => {
  expect(placeLabels([at(100, "normal"), at(120, "borderline")]).map((l) => l.mark.y)).toEqual([120]);
});

test("같은 쪽 이름표끼리 겹치지 않는다", () => {
  const labels = placeLabels([at(128), at(132), at(142), at(152), at(98), at(102)]);
  for (const side of ["left", "right"]) {
    const ys = labels.filter((l) => l.side === side).map((l) => l.y);
    for (let i = 1; i < ys.length; i++) expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(40);
  }
});
