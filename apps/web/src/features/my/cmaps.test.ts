import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { expect, test } from "vitest";

// 화면이 쓰는 표는 pdfjs-dist에서 한글 것만 옮긴 것이다. 라이브러리를 올리고 표를 그대로 두면 글자를 잘못 읽을 수 있다.
test("한글 글자표가 설치된 pdfjs-dist와 같다", () => {
  const from = join(dirname(createRequire(import.meta.url).resolve("pdfjs-dist/package.json")), "cmaps");
  const ours = join(import.meta.dirname, "../../../public/pdfjs/cmaps");
  const korean = readdirSync(from).filter((name) => /^(KSC|UniKS|Adobe-Korea1)/.test(name));
  expect(readdirSync(ours).filter((name) => name !== "LICENSE").sort()).toEqual(korean.sort());
  for (const name of korean) expect(readFileSync(join(ours, name)).equals(readFileSync(join(from, name))), name).toBe(true);
});
