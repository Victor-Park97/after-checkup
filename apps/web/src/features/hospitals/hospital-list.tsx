"use client";

import { CardList, InfoRow, Notice, Section, Skeleton, Text } from "@bodylog/ui";
import { useEffect, useState } from "react";
import type { Hospital } from "@/server/hospitals";
import { hospitalUrl } from "./map-search";

/** `query`가 바뀌면 부르는 쪽이 key로 새로 만든다. 앞 지역의 병원이 남아 보이지 않게 한다. */
export function HospitalList({ query, title }: { query: string; title: string }) {
  const [found, setFound] = useState<Hospital[] | "failed">();

  useEffect(() => {
    const leave = new AbortController();
    fetch(`/hospitals/list?${query}`, { signal: leave.signal })
      .then((response) => (response.ok ? response.json() : "failed"))
      .catch(() => "failed")
      .then((result) => !leave.signal.aborted && setFound(result));
    return () => leave.abort();
  }, [query]);

  return (
    <Section title={title}>
      {!found && <Skeleton shape="card" count={2} />}
      {found === "failed" && <Notice live>병원 목록을 불러오지 못했어요. 네이버 지도에서 찾아 주세요</Notice>}
      {Array.isArray(found) && !found.length && <Notice live>이 지역에서 찾은 병원이 없어요. 시·군·구를 바꿔 보세요</Notice>}
      {Array.isArray(found) && found.length > 0 && (
        <>
          <Text variant="caption">
            <span role="status">네이버 검색에서 먼저 나온 {found.length}곳이에요.</span> 추천 순위가 아니에요. 누르면 네이버 지도에서 리뷰와 진료 시간을 볼 수 있어요.
          </Text>
          <CardList>
            {found.map((hospital) => (
              <InfoRow key={`${hospital.name} ${hospital.address}`} icon="hospital" title={hospital.name} href={hospitalUrl(hospital)} external>
                {hospital.kind} · {hospital.address}
              </InfoRow>
            ))}
          </CardList>
        </>
      )}
    </Section>
  );
}
