import { PageHeader, Skeleton } from "@bodylog/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BodyFigure } from "@/components/body-figure";
import { Shell } from "@/components/shell";
import { Account } from "@/features/auth/account";
import { requirePerson } from "@/server/session";

export const metadata: Metadata = { title: "예시 결과 | 바디로그", robots: { index: false } };

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <Shell current="/results" tint virtual>
          <Skeleton shape="card" count={3} />
        </Shell>
      }
    >
      <Results />
    </Suspense>
  );
}

async function Results() {
  const { person, session } = await requirePerson("/results");
  return (
    <Shell current="/results" tint virtual account={<Account label={person.label} session={session} />}>
      <PageHeader title={`${person.exams.at(-1)!.year}년 검진`} description="결과 화면을 준비하고 있어요." />
      <div className="mx-auto w-full max-w-figure">
        <BodyFigure sex={person.sex} marks={[]} />
      </div>
    </Shell>
  );
}
