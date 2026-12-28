import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const TYPES = "feat|fix|docs|refactor|perf|test|chore";
const SUBJECT = new RegExp(`^(${TYPES})(\\([a-z0-9-]+\\))?: \\S.*$`);
const BRANCH = new RegExp(`^(${TYPES})/[a-z0-9]+(-[a-z0-9]+)*$`);
const SECTIONS = ["무엇을, 왜", "내가 내린 판단", "확인한 것", "확인하지 못한 것"];

function readSections(body) {
  const sections = new Map();
  let name;
  for (const line of body.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/)) {
    const heading = line.match(/^## (.+?)\s*$/);
    if (heading) {
      name = heading[1];
      sections.set(name, "");
    } else if (name) {
      sections.set(name, `${sections.get(name)}${line}\n`);
    }
  }
  return sections;
}

export function checkConvention({ title, body, headRefName, commits, files }) {
  const problems = [];

  if (!BRANCH.test(headRefName)) {
    problems.push(`브랜치 이름은 "종류/영문-이름" 형식이어야 합니다: ${headRefName}`);
  }
  if (!SUBJECT.test(title)) {
    problems.push(`PR 제목은 "종류: 내용" 형식이어야 합니다: ${title}`);
  }
  for (const { messageHeadline } of commits) {
    if (!SUBJECT.test(messageHeadline)) {
      problems.push(`커밋 제목은 "종류: 내용" 형식이어야 합니다: ${messageHeadline}`);
    }
  }

  const sections = readSections(body ?? "");
  for (const name of SECTIONS) {
    if (!sections.get(name)?.trim()) problems.push(`PR 설명의 "${name}"을 채워 주세요.`);
  }
  const checked = sections.get("확인한 것");
  if (checked?.trim() && !/^\s*- \[x\]/im.test(checked)) {
    problems.push('"확인한 것"에 실제로 확인한 항목을 하나 이상 표시해 주세요.');
  }

  for (const { path } of files) {
    const file = path.split("/").at(-1);
    if (file.startsWith(".env") && file !== ".env.example") {
      problems.push(`비밀값이 들어갈 수 있는 파일은 커밋하지 않습니다: ${path}`);
    }
  }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const problems = checkConvention(JSON.parse(readFileSync(0, "utf8")));
  for (const problem of problems) console.error(`- ${problem}`);
  if (problems.length) process.exit(1);
  console.log("컨벤션 검사를 통과했습니다.");
}
