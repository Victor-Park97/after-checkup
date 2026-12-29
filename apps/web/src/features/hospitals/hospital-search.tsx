"use client";

import { Button, ButtonLink, Card, Grid, SelectField } from "@bodylog/ui";
import { useSearchParams } from "next/navigation";
import { DEPARTMENTS, REGIONS, known, mapUrl } from "./map-search";

const options = (names: string[]) => names.map((name) => ({ value: name, label: name }));

export function HospitalSearch() {
  const query = useSearchParams();
  const department = known(DEPARTMENTS, query.get("dept"));
  const region = known(REGIONS, query.get("region"));

  /** 새로고침과 뒤로 가기에도 고른 값이 남게 주소에 둔다(S1-3). 고를 때마다 방문 기록을 늘리지는 않는다. */
  const choose = (next: { dept?: string; region?: string }) => {
    const chosen = Object.entries({ dept: department, region, ...next }).filter(([, value]) => value);
    window.history.replaceState(null, "", chosen.length ? `/hospitals?${new URLSearchParams(chosen)}` : "/hospitals");
  };

  return (
    <Card>
      <Grid>
        <SelectField label="진료과" value={department} onChange={(event) => choose({ dept: event.target.value })} options={options(DEPARTMENTS)} />
        <SelectField label="지역" placeholder="내 주변" value={region} onChange={(event) => choose({ region: event.target.value })} options={options(REGIONS)} />
      </Grid>
      {department ? (
        <ButtonLink href={mapUrl(region, department)} external full>
          {`네이버 지도에서 ${region || "내 주변"} ${department} 찾기`}
        </ButtonLink>
      ) : (
        <Button full disabled>
          진료과를 골라 주세요
        </Button>
      )}
    </Card>
  );
}
