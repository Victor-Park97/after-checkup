import { Notice, PageHeader, Skeleton } from "@bodylog/ui";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { HospitalSearch } from "@/features/hospitals/hospital-search";

export const metadata: Metadata = { title: "병원 찾기 | 바디로그" };

export default function HospitalsPage() {
  return (
    <Shell current="/hospitals" tint footer="병원 정보는 네이버 지도에서 제공해요">
      <PageHeader title="어떤 진료를 찾으세요?" description="진료과를 고르면 네이버 지도에서 가까운 병원을 보여 드려요." />
      <Suspense fallback={<Skeleton shape="card" />}>
        <HospitalSearch />
      </Suspense>
      <Notice>첫 진료비 지원은 병원과 의원에서 받을 수 있어요. 가기 전에 전화로 확인해 보세요</Notice>
    </Shell>
  );
}
