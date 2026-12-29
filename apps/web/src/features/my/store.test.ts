import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { Mine } from "./record";

const KEY = "bodylog.my";
const mine: Mine = { version: 1, sex: "male", exams: [{ year: 2026, treating: [], values: { glucose: 95 } }] };
const page = new EventTarget();
let box: Map<string, string>;
let blocked: boolean;

const guard = <T,>(run: () => T) => {
  if (blocked) throw new DOMException("막힘", "SecurityError");
  return run();
};

beforeEach(() => {
  box = new Map();
  blocked = false;
  vi.resetModules();
  vi.stubGlobal("window", page);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => guard(() => box.get(key) ?? null),
    setItem: (key: string, value: string) => guard(() => box.set(key, value)),
    removeItem: (key: string) => guard(() => box.delete(key)),
  });
});
afterEach(() => vi.unstubAllGlobals());

const elsewhere = (key: string | null) => page.dispatchEvent(Object.assign(new Event("storage"), { key }));

test("저장하고, 같은 값을 다시 읽으면 같은 객체를 주고, 지운다", async () => {
  const { readMine, saveMine, clearMine } = await import("./store");
  expect(readMine()).toEqual({ status: "empty" });
  saveMine(mine);
  expect(readMine()).toEqual({ status: "ok", mine, kept: true });
  expect(readMine()).toBe(readMine());
  clearMine();
  expect(readMine()).toEqual({ status: "empty" });
  expect(box.size).toBe(0);
});

test("S12-13 저장 공간이 막히면 화면에만 두고, 풀린 뒤 저장하면 남긴다", async () => {
  const { readMine, saveMine } = await import("./store");
  blocked = true;
  expect(readMine()).toEqual({ status: "empty" });
  saveMine(mine);
  expect(readMine()).toEqual({ status: "ok", mine, kept: false });
  blocked = false;
  saveMine(mine);
  expect(readMine()).toEqual({ status: "ok", mine, kept: true });
});

test("S12-14 읽을 수 없는 내용은 알리기만 하고 지우지 않는다", async () => {
  const { readMine } = await import("./store");
  box.set(KEY, "{");
  expect(readMine()).toEqual({ status: "broken" });
  expect(box.get(KEY)).toBe("{");
});

test("S12-15 다른 탭에서 고치거나 지우면 알리고, 상관없는 키에는 반응하지 않는다", async () => {
  const { readMine, subscribe } = await import("./store");
  const listener = vi.fn();
  const stop = subscribe(listener);
  box.set(KEY, JSON.stringify(mine));
  elsewhere(KEY);
  expect(readMine()).toMatchObject({ status: "ok" });
  box.clear();
  elsewhere(null);
  expect(readMine()).toEqual({ status: "empty" });
  elsewhere("다른 키");
  expect(listener).toHaveBeenCalledTimes(2);
  stop();
  elsewhere(KEY);
  expect(listener).toHaveBeenCalledTimes(2);
});
