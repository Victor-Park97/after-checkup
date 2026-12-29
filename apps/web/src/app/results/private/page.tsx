import { ButtonLink, CardList, InfoRow, PageHeader, Skeleton, StateMessage } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ResultRows } from "@/components/results";
import { Shell } from "@/components/shell";
import { Account } from "@/features/auth/account";
import { CrisisLine } from "@/features/results/crisis-line";
import { PRIVATE, byUrgency } from "@/judgement/items";
import { koreanDate } from "@/server/date";
import { exampleResults } from "@/server/example-results";
import { requirePerson } from "@/server/session";

// 탭 제목에 어떤 검사인지 쓰지 않는다(S2-10).
export const metadata: Metadata = { title: "따로 보는 결과 | 바디로그", robots: { index: false } };

export default function PrivatePage({ searchParams }: PageProps<"/results/private">) {
  return (
    <Suspense
      fallback={
        <Shell current="/results" tint virtual>
          <Skeleton shape="card" count={2} />
        </Shell>
      }
    >
      <PrivateResults searchParams={searchParams} />
    </Suspense>
  );
}

async function PrivateResults({ searchParams }: Pick<PageProps<"/results/private">, "searchParams">) {
  const asked = [(await searchParams).year].flat()[0];
  const { person, session } = await requirePerson(asked === undefined ? "/results/private" : `/results/private?${new URLSearchParams({ year: asked })}`);
  const { exams, year, latest, apart, crisis, support } = exampleResults(person, asked, koreanDate(new Date()));
  const covered = support?.items.filter(({ test }) => PRIVATE.includes(test)) ?? [];
  const summary = `/results?year=${year}`;

  return (
    <Shell current="/results" tint virtual account={<Account label={person.label} session={session} />}>
      <PageHeader as={Link} back={{ href: summary, label: "결과로 돌아가기" }} title="따로 보는 결과" eyebrow={`${year}년 검진`} />
      {crisis && <CrisisLine />}
      {apart.length ? (
        <ResultRows exams={exams} year={year} items={byUrgency(exams, year, apart)} todo={latest} />
      ) : (
        <StateMessage
          title={`${year}년에는 따로 보는 검사를 받지 않았어요`}
          action={
            <ButtonLink as={Link} href={summary} variant="secondary">
              결과 요약 보기
            </ButtonLink>
          }
        />
      )}
      {support && covered.length > 0 && (
        <CardList>
          <InfoRow as={Link} icon="cost" href="/guide/cost" title={support.status === "open" ? "첫 진료비 지원" : "첫 진료비 지원 기한이 지났어요"}>
            {support.status === "open" ? `${covered.map(({ name }) => name).join(", ")} 진료. ${support.until}까지 병원과 의원에서 1회` : "진료 권장은 그대로예요"}
          </InfoRow>
        </CardList>
      )}
    </Shell>
  );
}
