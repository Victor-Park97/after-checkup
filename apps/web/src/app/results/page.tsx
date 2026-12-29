import { ButtonLink, CardList, Columns, Disclosure, InfoRow, Notice, PageHeader, Row, STATUS, Section, SegmentedLinks, Skeleton, Stack, Text, TextLink, ValueList } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResultFigure, ResultRows, StageTally, headline, valueText } from "@/components/results";
import { Shell } from "@/components/shell";
import { SOURCES } from "@/data/criteria";
import { Account } from "@/features/auth/account";
import { CrisisLine } from "@/features/results/crisis-line";
import { PRIVATE, byUrgency } from "@/judgement/items";
import { koreanDate } from "@/server/date";
import { exampleResults } from "@/server/example-results";
import { requirePerson } from "@/server/session";

export const metadata: Metadata = { title: "예시 결과 | 바디로그", robots: { index: false } };

export default function ResultsPage({ searchParams }: PageProps<"/results">) {
  return (
    <Suspense
      fallback={
        <Shell current="/results" wide tint virtual>
          <Skeleton shape="card" count={3} />
        </Shell>
      }
    >
      <Results searchParams={searchParams} />
    </Suspense>
  );
}

async function Results({ searchParams }: Pick<PageProps<"/results">, "searchParams">) {
  const asked = [(await searchParams).year].flat()[0];
  const { person, session } = await requirePerson(asked === undefined ? "/results" : `/results?${new URLSearchParams({ year: asked })}`);
  const { exams, years, year, latest, missing, items, apart, crisis, support, notTaken, next } = exampleResults(person, asked, koreanDate(new Date()));
  const see = byUrgency(exams, year, items.filter(({ stage }) => stage && stage !== "normal"));
  const normal = items.filter(({ stage }) => stage === "normal");
  const plain = items.filter(({ stage }) => !stage);
  const concern = apart.some(({ stage }) => stage !== "normal" && stage !== "treating");

  const detail = (test: string, from = year) => `/results/${test}?year=${from}`;

  return (
    <Shell current="/results" wide tint virtual account={<Account label={person.label} session={session} />}>
      {missing && <Notice tone="info">{`${/^\d{4}$/.test(asked ?? "") ? `${asked}년` : "고른 연도의"} 기록이 없어 최신 결과를 보여 드려요`}</Notice>}
      <Columns
        ratio="side"
        sticky="left"
        left={
          <>
            <Stack>
              {years.length > 1 ? (
                <SegmentedLinks as={Link} label="연도" current={`${year}`} items={years.map((it) => ({ label: `${it}`, href: `/results?year=${it}` }))} />
              ) : (
                <Text variant="label">{year}년 검진</Text>
              )}
              <PageHeader title={(latest && headline(items, apart)) || `${year}년 결과예요`} />
              {!latest && (
                <Row>
                  <ButtonLink as={Link} href="/results" variant="secondary" size="small">
                    최신 결과 보기
                  </ButtonLink>
                </Row>
              )}
            </Stack>
            {crisis && <CrisisLine />}
            <StageTally items={items} />
            <ResultFigure sex={person.sex} items={items} />
          </>
        }
        right={
          <>
            {see.length > 0 && (
              <Section title="먼저 볼 항목">
                <ResultRows exams={exams} year={year} items={see} todo={latest} hrefOf={({ test }) => detail(test)} />
              </Section>
            )}
            {(support || apart.length > 0 || next) && (
              <Section title="더 챙길 것">
                <CardList>
                  {support && <SupportRow {...support} />}
                  {apart.length > 0 && (
                    <InfoRow as={Link} icon="lock" title={concern ? "따로 확인할 결과가 있어요" : "따로 모아 둔 결과가 있어요"} href={`/results/private?year=${year}`}>
                      다른 사람이 보지 않을 때 열어 보세요
                    </InfoRow>
                  )}
                  {next && (
                    <InfoRow icon="calendar" title={`다음 검진은 ${next.year}년`}>
                      {next.notes.join(". ") || "2년마다 받아요"}
                    </InfoRow>
                  )}
                </CardList>
              </Section>
            )}
            <Stack>
              <Disclosure key={year} summary={`정상 ${normal.length}개 보기`} open={!see.length}>
                <ValueList as={Link} items={[...normal.map((item) => ({ name: item.name, value: valueText(item), href: detail(item.test) })), ...plain.map((item) => ({ name: `${item.name} (판정 없음)`, value: valueText(item), href: detail(item.test) }))]} />
              </Disclosure>
              {notTaken.length > 0 && (
                <Disclosure summary={`이번에 받지 않은 검사 ${notTaken.length}개`}>
                  <ValueList as={Link} items={notTaken.map(({ year: taken, item }) => ({ name: item.name, value: `${taken}년 ${item.stage ? STATUS[item.stage].label : valueText(item)}`, href: detail(item.test, taken) }))} />
                </Disclosure>
              )}
            </Stack>
            <Text variant="caption">
              모든 연도를 2026년 건강검진 실시기준으로 나눴어요. 검진기관마다 기준이 다를 수 있어요. 출처:{" "}
              <TextLink href={SOURCES.screeningTable.url} external>
                {SOURCES.screeningTable.title}
              </TextLink>
            </Text>
          </>
        }
      />
    </Shell>
  );
}

function SupportRow({ status, until, items }: NonNullable<ReturnType<typeof exampleResults>["support"]>) {
  if (status === "closed")
    return (
      <InfoRow icon="cost" title="첫 진료비 지원 기한이 지났어요">
        진료 권장은 그대로예요
      </InfoRow>
    );
  const names = items.filter(({ test }) => !PRIVATE.includes(test)).map(({ name }) => name);
  return (
    <InfoRow as={Link} icon="cost" href="/guide/cost" title={names.length ? "첫 진료비 지원" : "첫 진료비 지원을 받을 수 있는 결과가 있어요"}>
      {`${names.length ? `${names.join(", ")} 진료. ` : ""}${until}까지 병원과 의원에서 1회`}
    </InfoRow>
  );
}
