import { ButtonLink, Card, CardList, InfoRow, Notice, PageHeader, Skeleton, Stack, Text } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { CookieNotice } from "@/features/auth/cookie-notice";
import { NaverButton } from "@/features/auth/naver-button";
import { naverReady } from "@/server/naver";
import { safeNext, withNext } from "@/server/next-path";
import { readSession } from "@/server/session";

export const metadata: Metadata = { title: "로그인 | 바디로그", robots: { index: false } };

const REASON: Record<string, { text: string; tone: "info" | "danger" }> = {
  login: { text: "먼저 로그인해 주세요", tone: "info" },
  expired: { text: "1시간이 지나 로그아웃됐어요. 다시 로그인해 주세요", tone: "info" },
  cancel: { text: "네이버 로그인을 취소했어요", tone: "info" },
  failed: { text: "로그인하지 못했어요. 다시 눌러 주세요", tone: "danger" },
};

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <Shell tint virtual>
      <PageHeader title="예시 결과를 볼까요?" description="로그인하면 성별과 연령대가 비슷한 가상 결과를 바로 보여 드려요." />
      <Suspense fallback={<Skeleton shape="card" count={2} />}>
        <Choices searchParams={searchParams} />
      </Suspense>
    </Shell>
  );
}

async function Choices({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const query = await searchParams;
  const next = safeNext([query.next].flat()[0]);
  const reason = REASON[[query.reason].flat()[0] ?? ""];
  if ((await readSession()).status === "ok")
    return (
      <Card>
        <Text variant="strong">이미 로그인했어요</Text>
        <ButtonLink href={next ?? "/results"}>이어서 보기</ButtonLink>
      </Card>
    );
  const naver = naverReady();
  return (
    <>
      <CookieNotice />
      {reason && <Notice tone={reason.tone}>{reason.text}</Notice>}
      <Stack>
        {naver && <NaverButton href={withNext("/login/naver", next)} />}
        <ButtonLink as={Link} href={withNext("/demo", next)} variant="secondary" full>
          로그인 없이 예시로 둘러보기
        </ButtonLink>
      </Stack>
      <CardList>
        {naver && (
          <InfoRow icon="lock" title="네이버에서 쓰는 정보">
            성별과 연령대로 비슷한 예시를 고르고 저장하지 않아요
          </InfoRow>
        )}
        <InfoRow as={Link} icon="person" title="내 수치를 넣고 싶다면" href="/my">
          로그인 없이 이 브라우저에만 저장해요
        </InfoRow>
        <InfoRow icon="results" title="보여 드리는 결과">
          실제 검진 기록이 아니라 가상으로 만든 결과예요
        </InfoRow>
      </CardList>
    </>
  );
}
