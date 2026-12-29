import { ButtonLink, Card, Columns, Disclosure, Heading, HistoryTable, Metric, PageHeader, RangeBar, Row, Section, SegmentedLinks, Skeleton, Stack, StateMessage, StatusBadge, Text, TextLink, TrendChart } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { valueText } from "@/components/results";
import { Shell } from "@/components/shell";
import { SOURCES, type Band, type SourceId } from "@/data/criteria";
import { Account } from "@/features/auth/account";
import { meaningOf, todoOf, type Item } from "@/judgement/items";
import { exampleItem } from "@/server/example-item";
import { requirePerson } from "@/server/session";

// 탭 제목에 검사 이름을 쓰지 않는다(S2-10).
export const metadata: Metadata = { title: "예시 결과 | 바디로그", robots: { index: false } };

type Props = PageProps<"/results/[item]">;

export default function ItemPage(props: Props) {
  return (
    <Suspense
      fallback={
        <Shell current="/results" wide tint virtual>
          <Skeleton shape="card" count={3} />
        </Shell>
      }
    >
      <Detail {...props} />
    </Suspense>
  );
}

async function Detail({ params, searchParams }: Props) {
  const { item: name } = await params;
  const asked = [(await searchParams).year].flat()[0];
  const here = `/results/${encodeURIComponent(name)}`;
  const { person, session } = await requirePerson(asked === undefined ? here : `${here}?${new URLSearchParams({ year: asked })}`);
  const found = exampleItem(person, name, asked);
  const shell = { current: "/results", tint: true, virtual: true, account: <Account label={person.label} session={session} /> };

  if (found.kind === "unknown" || found.kind === "never")
    return (
      <Shell {...shell}>
        <StateMessage
          level={1}
          title={found.kind === "unknown" ? "없는 검사예요" : "받지 않은 검사예요"}
          description={found.kind === "unknown" ? "주소를 다시 확인해 주세요." : undefined}
          action={
            <ButtonLink as={Link} href="/results">
              결과로 돌아가기
            </ButtonLink>
          }
        />
      </Shell>
    );

  const back = { href: `/results?year=${found.year}`, label: "결과로 돌아가기" };
  if (found.kind === "skipped")
    return (
      <Shell {...shell}>
        <PageHeader as={Link} back={back} title={`${found.year}년에는 받지 않았어요`} description="기록이 있는 연도를 골라 주세요." />
        <SegmentedLinks as={Link} label="기록이 있는 연도" items={found.years.map((year) => ({ label: `${year}`, href: `${here}?year=${year}` }))} />
      </Shell>
    );

  const { item, year, latest, range, history } = found;
  const todo = latest ? todoOf(item) : undefined;
  return (
    <Shell {...shell} wide>
      <PageHeader as={Link} back={back} title={item.name} eyebrow={`${year}년 검진`} />
      <Columns
        ratio="even"
        left={
          <>
            <Card>
              {item.stage && (
                <Row>
                  <StatusBadge status={item.stage} />
                </Row>
              )}
              {item.points ? <Metric value={item.value} unit={item.unit} /> : <Heading level={2}>{item.value}</Heading>}
              {item.label && item.label !== item.value && <Text>{item.label}</Text>}
              {range && <RangeBar bands={range.bands.map(toBand)} current={range.current} value={range.value} />}
            </Card>
            <Section title="무슨 뜻인가요?">
              <Text>{meaningOf(item)}</Text>
            </Section>
            {todo && (
              <Section title="다음에 할 일">
                <Text>{todo}</Text>
                {item.test !== "oral" && ["urgent", "suspected", "borderline"].includes(item.stage ?? "") && (
                  <ButtonLink as={Link} href="/hospitals" icon="pin">
                    병원 찾기
                  </ButtonLink>
                )}
              </Section>
            )}
          </>
        }
        right={
          <>
            {history.length > 1 && (
              <Section title="연도별 변화">
                <Card>
                  <Trend name={item.name} history={history} />
                  <HistoryTable
                    caption={`연도별 ${item.name}`}
                    rows={history.map((record) => ({ year: record.year, value: record.item && valueText(record.item), status: record.item?.stage ?? undefined })).reverse()}
                  />
                </Card>
              </Section>
            )}
            {item.sources.length > 0 && (
              <Disclosure summary="판정 기준과 출처" open>
                <Stack gap="tight">
                  {item.sources.map((id) => (
                    <Source key={id} id={id} />
                  ))}
                  <Text variant="caption">기준은 검진기관마다 다를 수 있어요. 모든 연도를 2026년 기준으로 봤어요.</Text>
                </Stack>
              </Disclosure>
            )}
          </>
        }
      />
    </Shell>
  );
}

type History = { year: number; item: Item | null }[];

function Trend({ name, history }: { name: string; history: History }) {
  const lines = Math.max(...history.map(({ item }) => item?.points?.length ?? 0));
  if (!lines) return null;
  const names = lines === 2 ? ["위 혈압", "아래 혈압"] : [name];
  return <TrendChart label={`연도별 ${name}`} years={history.map(({ year }) => year)} series={names.map((line, i) => ({ name: line, values: history.map(({ item }) => item?.points?.[i] ?? null) }))} />;
}

function Source({ id }: { id: SourceId }) {
  const { title, year, location, ...rest } = SOURCES[id];
  const url = "url" in rest ? rest.url : undefined;
  const text = `${title}, ${year}년`;
  return (
    <Text variant="caption">
      {url ? (
        <TextLink href={url} external>
          {text}
        </TextLink>
      ) : (
        text
      )}{" "}
      {location}
    </Text>
  );
}

function toBand({ stage, label, min, max, above, below }: Band) {
  const from = min ?? above;
  const to = max ?? below;
  const range = from === undefined ? `${to} ${max === undefined ? "미만" : "이하"}` : to === undefined ? `${from} ${min === undefined ? "초과" : "이상"}` : `${from}~${to}`;
  return { status: stage, label, from, to, range };
}
