import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkConvention } from "./check-convention.mjs";

const pr = (changes = {}) => ({
  title: "feat: 혈압 판정을 추가한다",
  body: "## 무엇을, 왜\n판정 추가\n## 내가 내린 판단\n서버에서 판정\n## 확인한 것\n- [x] 테스트\n## 확인하지 못한 것\n없음",
  headRefName: "feat/blood-pressure",
  commits: [{ messageHeadline: "feat: 혈압 판정을 추가한다" }],
  files: [{ path: "apps/web/.env.example" }],
  ...changes,
});

test("규칙을 지킨 PR은 통과한다", () => {
  assert.deepEqual(checkConvention(pr()), []);
});

test("아무것도 채우지 않은 PR 양식은 통과하지 못한다", () => {
  const body = readFileSync(new URL("../.github/pull_request_template.md", import.meta.url), "utf8");
  assert.equal(checkConvention(pr({ body })).length, 4);
});

test("줄바꿈이 CRLF인 설명도 읽는다", () => {
  assert.deepEqual(checkConvention(pr({ body: pr().body.replaceAll("\n", "\r\n") })), []);
});

for (const [name, changes] of [
  ["브랜치 이름", { headRefName: "my-work" }],
  ["PR 제목", { title: "혈압 판정" }],
  ["커밋 제목", { commits: [{ messageHeadline: "수정" }] }],
  ["비밀값 파일", { files: [{ path: "apps/web/.env.local" }] }],
]) {
  test(`${name}이 규칙에 어긋나면 알려 준다`, () => {
    assert.equal(checkConvention(pr(changes)).length, 1);
  });
}
