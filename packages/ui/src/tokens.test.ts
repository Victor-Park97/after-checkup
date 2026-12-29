import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { compile } from "tailwindcss";
import { describe, expect, test } from "vitest";

const root = join(import.meta.dirname, "../../..");
const tokens = readFileSync(join(import.meta.dirname, "tokens.css"), "utf8");
const color = (name: string) => {
  const hex = tokens.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1];
  if (!hex) throw new Error(`${name} 색이 없다`);
  return hex;
};
const light = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [light(color(a)), light(color(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("색 대비 (D2-1)", () => {
  const states = ["good", "caution", "danger", "info", "neutral"];
  test.each([
    ...["surface", "background", "neutral-soft"].flatMap((bg) => [["text", bg], ["text-sub", bg], ["primary", bg]]),
    ["on-primary", "primary"],
    ["on-primary", "primary-hover"],
    ["primary", "primary-soft"],
    ["text", "primary-soft"],
    ["primary-hover", "primary-soft"],
    ["text-sub", "primary-soft"],
    ...states.flatMap((s) => [[s, "surface"], [s, "background"], [s, `${s}-soft`]]),
  ])("글자 %s / 바탕 %s 는 4.5:1 이상", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  test.each([
    ["border-input", "surface"],
    ["border-input", "background"],
    ["focus", "surface"],
    ["focus", "background"],
  ])("테두리 %s / 바탕 %s 는 3:1 이상", (line, background) => {
    expect(contrast(line, background)).toBeGreaterThanOrEqual(3);
  });
});

describe("토큰만 쓰기 (D1-1)", () => {
  const files = ["packages/ui/src", "apps/web/src"].flatMap((dir) =>
    globSync("**/*.tsx", { cwd: join(root, dir) })
      .filter((f) => !/\.(test|stories)\./.test(f))
      .map((f) => `${dir}/${f}`),
  );
  const UTILITY =
    /^(?:[a-z-]+(?:\[[^\]]+\])?:)*-?(?:bg|text|border|ring|fill|stroke|font|rounded|[pm][xytblr]?|gap(?:-[xy])?|size|[wh]|(?:min|max)-[wh]|top|left|right|bottom|inset(?:-[xy])?)-[^\s]+$/;
  const wordsOf = (file: string) =>
    [...readFileSync(join(root, file), "utf8").matchAll(/["'`]([^"'`\n]*)["'`]/g)].flatMap((m) => m[1].replace(/\$\{[^}]*\}/g, " ").split(/\s+/));

  test("색 코드를 직접 쓰지 않는다", () => {
    const found = files.filter((f) => /#[0-9a-f]{3,8}\b(?=["'`\])\s;])/i.test(readFileSync(join(root, f), "utf8")));
    expect(found).toEqual([]);
  });

  test("토큰에 없는 색, 크기, 간격 클래스를 쓰지 않는다", async () => {
    const require = createRequire(import.meta.url);
    const css = readFileSync(join(import.meta.dirname, "styles.css"), "utf8").replace(/@source[^;]+;|@import "pretendard[^;]+;/g, "");
    const { build } = await compile(`@import "tailwindcss";\n${css}`, {
      base: import.meta.dirname,
      loadStylesheet: async (id, base) => {
        const path = id === "tailwindcss" ? require.resolve("tailwindcss/index.css") : join(base, id);
        return { path, base, content: readFileSync(path, "utf8") };
      },
    });
    let before = build([]);
    const missing: string[] = [];
    const seen = new Set<string>();
    for (const file of files)
      for (const word of wordsOf(file)) {
        if (!UTILITY.test(word) || seen.has(word)) continue;
        seen.add(word);
        const after = build([word]);
        if (after === before) missing.push(`${file}: ${word}`);
        before = after;
      }
    expect(seen.size).toBeGreaterThan(50);
    expect(missing).toEqual([]);
  });
});
