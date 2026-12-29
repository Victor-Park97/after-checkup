import { describe, expect, it } from "vitest";
import { safeNext, withNext } from "./next-path";

describe("safeNext", () => {
  it.each(["/results", "/results/glucose?year=2026", "/guide/cost", "/hospitals"])("%s는 허용한다", (path) => {
    expect(safeNext(path)).toBe(path);
  });
  it.each([undefined, null, "", "/", "results", "//evil.com", "/\\evil.com", "/\t/evil.com", "https://evil.com/results", "/resultsx", "/login", "/results/../login", "/results/%2e%2e/logout", "/guide/cost/x", "javascript:alert(1)"])(
    "%j는 버린다",
    (path) => {
      expect(safeNext(path)).toBeNull();
    },
  );
});

it("withNext는 이유와 주소를 함께 붙인다", () => {
  expect(withNext("/login", null)).toBe("/login");
  expect(withNext("/login", "/results?a=1&b=2", "expired")).toBe("/login?reason=expired&next=%2Fresults%3Fa%3D1%26b%3D2");
});
