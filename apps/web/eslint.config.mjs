import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/** 개발 계획 2장의 방향을 거슬러 가져다 쓰면 실패한다. */
const keepAway = (files, folders, message) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          // `next/server`처럼 이름이 같은 외부 경로는 막지 않는다.
          { regex: `^(@|\\.{1,2})/(.*/)?(${folders.join("|")})(/|$)`, message },
        ],
      },
    ],
  },
});
const folder = (name) => [`src/${name}/**/*.{ts,tsx}`];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  keepAway(folder("data"), ["app", "features", "components", "server", "judgement"], "data는 다른 폴더를 모릅니다."),
  keepAway(folder("judgement"), ["app", "features", "components", "server", "data/people"], "judgement는 값만 받아 판정합니다."),
  keepAway(folder("app"), ["data/people"], "가상 인물의 기록은 server에서만 읽습니다."),
  keepAway(folder("server"), ["app", "features", "components"], "server는 화면을 모릅니다."),
  keepAway(folder("components"), ["app", "features", "server", "data/people"], "components는 어디에서 온 결과인지 모릅니다."),
  keepAway(folder("features"), ["app", "features", "data/people"], "features는 주소, 다른 features, 가상 인물의 기록을 모릅니다."),
  keepAway(folder("features/my"), ["app", "features", "server", "data/people"], "내 결과는 서버와 가상 인물을 쓰지 않습니다."),
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
