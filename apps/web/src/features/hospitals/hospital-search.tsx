"use client";

import { Button, ButtonLink, Card, Grid, SelectField } from "@bodylog/ui";
import { useSearchParams } from "next/navigation";
import { REGIONS } from "@/data/regions";
import { HospitalList } from "./hospital-list";
import { DEPARTMENTS, mapUrl, placeQuery, queryOf, readPlace, type Place } from "./map-search";

const options = (names: readonly string[]) => names.map((name) => ({ value: name, label: name }));

export function HospitalSearch() {
  const place = readPlace(useSearchParams());
  const districts = REGIONS[place.region] ?? [];

  /** 새로고침과 뒤로 가기에도 고른 값이 남게 주소에 둔다(S1-3). 고를 때마다 방문 기록을 늘리지는 않는다. */
  const choose = (next: Partial<Place>) => {
    const query = placeQuery({ ...place, ...next });
    window.history.replaceState(null, "", query.size ? `/hospitals?${query}` : "/hospitals");
  };

  const query = `${placeQuery(place)}`;
  const listed = place.department && place.region;
  const toMap = (
    <ButtonLink href={mapUrl(place)} external full>
      {listed ? "네이버 지도에서 더 보기" : `네이버 지도에서 내 주변 ${place.department} 찾기`}
    </ButtonLink>
  );

  return (
    <>
      <Card>
        <SelectField label="진료과" value={place.department} onChange={(event) => choose({ department: event.target.value })} options={options(DEPARTMENTS)} />
        <Grid>
          <SelectField label="시·도" placeholder="내 주변" value={place.region} onChange={(event) => choose({ region: event.target.value, district: "" })} options={options(Object.keys(REGIONS))} />
          {districts.length > 0 && (
            <SelectField label="시·군·구" placeholder="전체" value={place.district} onChange={(event) => choose({ district: event.target.value })} options={options(districts)} />
          )}
        </Grid>
        {!place.department && (
          <Button full disabled>
            진료과를 골라 주세요
          </Button>
        )}
        {place.department && !place.region && toMap}
      </Card>
      {listed && (
        <>
          <HospitalList key={query} query={query} title={queryOf(place)} />
          {toMap}
        </>
      )}
    </>
  );
}
