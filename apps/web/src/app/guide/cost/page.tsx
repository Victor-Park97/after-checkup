import { ButtonLink, CardList, InfoRow, PageHeader, Text, TextLink } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";
import { SOURCES } from "@/data/criteria";

export const metadata: Metadata = { title: "비용 안내 | 바디로그" };

/** 누구에게나 같은 설명이다. 예시 인물이 받을 수 있는지는 예시 결과에서 보여 준다(S6-1). */
export default function CostPage() {
  return (
    <Shell current="/guide/cost" tint>
      <PageHeader title="첫 진료비 지원 안내" description="검진에서 아래 질환이 의심되면 첫 진료 1회의 본인부담이 없어요." />
      <CardList>
        <InfoRow icon="results" title="대상 질환">
          고혈압, 당뇨병, 이상지질혈증, 폐결핵, 우울증, 조기정신증, C형간염
        </InfoRow>
        <InfoRow icon="calendar" title="기한">
          검진받은 다음 해 3월 31일까지
        </InfoRow>
        <InfoRow icon="hospital" title="갈 수 있는 곳">
          병원과 의원. 상급종합·종합·치과·한방·요양·정신병원과 치과의원·한의원은 제외돼요. 폐결핵은 상급종합·종합병원도 돼요.
        </InfoRow>
        <InfoRow icon="cost" title="실손보험">
          실손24에서 청구할 수 있어요
        </InfoRow>
      </CardList>
      <ButtonLink as={Link} href="/hospitals" icon="pin">
        병원 찾기
      </ButtonLink>
      <Text variant="caption">
        출처:{" "}
        <TextLink href={SOURCES.resultForm.url} external>
          {SOURCES.resultForm.title}
        </TextLink>{" "}
        65쪽
      </Text>
    </Shell>
  );
}
