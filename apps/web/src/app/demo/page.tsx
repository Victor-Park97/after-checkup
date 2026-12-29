import { CardButton, Grid, Notice, PageHeader, Skeleton, Text } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { CookieNotice } from "@/features/auth/cookie-notice";
import { listExamples } from "@/server/examples";
import { safeNext } from "@/server/next-path";

export const metadata: Metadata = { title: "예시로 둘러보기 | 바디로그", robots: { index: false } };

export default function DemoPage({ searchParams }: PageProps<"/demo">) {
  return (
    <Shell tint virtual>
      <PageHeader as={Link} back={{ href: "/login", label: "로그인" }} title="어떤 예시를 볼까요?" description="모두 가상의 검진 결과예요. 1시간 동안 볼 수 있어요." />
      <Suspense fallback={<Skeleton shape="card" count={4} />}>
        <Choices searchParams={searchParams} />
      </Suspense>
    </Shell>
  );
}

async function Choices({ searchParams }: Pick<PageProps<"/demo">, "searchParams">) {
  const query = await searchParams;
  const next = safeNext([query.next].flat()[0]);
  return (
    <>
      <CookieNotice />
      {query.reason === "failed" && <Notice tone="danger">시작하지 못했어요. 다시 눌러 주세요</Notice>}
      {/* 앞 사람의 결과가 남지 않도록 화면 전체를 새로 받는 일반 양식으로 보낸다(S3-19). */}
      <form action="/demo/start" method="post">
        {next && <input type="hidden" name="next" value={next} />}
        <Grid>
          {listExamples().map((p) => (
            <CardButton key={p.id} type="submit" name="person" value={p.id}>
              <Text as="span" variant="strong">
                {p.label}
              </Text>
              <Text as="span" variant="caption">
                검진 기록 {p.times}번
              </Text>
            </CardButton>
          ))}
        </Grid>
      </form>
    </>
  );
}
