import { renderToStaticMarkup as html } from "react-dom/server";
import { expect, test } from "vitest";
import { AppShell, Button, ButtonLink, HistoryTable, RangeBar, ResultRow, STATUSES, STATUS, SegmentedLinks, SelectField, StatusBadge, TextField, TrendChart } from ".";

test("상태마다 이름이 다르고 글자로 보인다", () => {
  const names = STATUSES.map((status) => STATUS[status].label);
  expect(new Set(names).size).toBe(STATUSES.length);
  for (const status of STATUSES) expect(html(<StatusBadge status={status} />)).toContain(STATUS[status].label);
});

test("D2-3 빠른 진료 권장만 아이콘이 있다", () => {
  expect(html(<StatusBadge status="urgent" />)).toContain("<svg");
  expect(html(<StatusBadge status="suspected" />)).not.toContain("<svg");
});

test("처리 중인 버튼은 초점을 잃지 않고 제출도 하지 않는다", () => {
  const button = html(<Button type="submit" loading>시작</Button>);
  expect(button).toContain('type="button"');
  expect(button).toContain('aria-busy="true"');
  expect(button).not.toContain(' disabled=""');
});

test("as로 넘긴 링크를 쓴다", () => {
  const Link = ({ href, children }: { href: string; children: string }) => <a data-next href={href}>{children}</a>;
  expect(html(<ButtonLink as={Link} href="/x">이동</ButtonLink>)).toContain("data-next");
  expect(html(<ResultRow as={Link} href="/x" name="혈압" value="120/80" />)).toContain("data-next");
});

test("누를 수 없는 결과에는 화살표가 없다", () => {
  expect(html(<ResultRow name="시력" value="1.0" />)).not.toContain("<svg");
});

test("막대는 판정한 쪽이 넘긴 구간을 고른 것으로 표시한다", () => {
  const bar = html(<RangeBar current={1} value={100} bands={[{ status: "normal", to: 100 }, { status: "borderline", from: 100, to: 126 }, { status: "suspected", from: 126 }]} />);
  expect(bar.match(/aria-current="true"[^>]*>([^<]+)/)?.[1]).toBe("경계");
});

test("S5-5 빠진 연도를 그래프와 표에 적는다", () => {
  expect(html(<TrendChart label="혈압" years={[2022, 2024, 2026]} series={[{ name: "위", values: [120, null, 130] }]} />)).toContain("기록 없음");
  expect(html(<HistoryTable caption="연도별 결과" rows={[{ year: 2024, value: null }]} />)).toContain("기록 없음");
});

test("고른 연도와 메뉴를 화면낭독기에 알린다", () => {
  expect(html(<SegmentedLinks label="연도" current="2024" items={[{ label: "2024", href: "?" }, { label: "2026", href: "?" }]} />).match(/aria-current="page"/g)).toHaveLength(1);
  const shell = html(<AppShell brand={{ href: "/", label: "이름" }} current="/a" menu={[{ href: "/a", label: "가", icon: "results" }]} footer="">본문</AppShell>);
  expect(shell.match(/aria-current="page"/g)).toHaveLength(2);
});

test("고르기 오류를 입력칸과 잇는다", () => {
  const field = html(<SelectField id="region" label="지역" options={[]} error="지역을 골라 주세요" />);
  expect(field).toContain('aria-describedby="region-error"');
  expect(field).toContain('id="region-error"');
});

test("D3-4 입력 칸은 이름, 단위, 오류가 칸과 연결된다", () => {
  const field = html(<TextField id="glucose" label="공복혈당" unit="mg/dL" error="소수점 없이 적어 주세요" />);
  expect(field).toContain('for="glucose"');
  expect(field).toContain('aria-describedby="glucose-unit glucose-error"');
  expect(field).toContain('aria-invalid="true"');
  expect(html(<TextField id="x" label="이름" />)).not.toContain("aria-");
});
