import { REGIONS } from "@/data/regions";

export const DEPARTMENTS = ["내과", "가정의학과", "산부인과", "안과", "이비인후과", "정신건강의학과", "치과"];

export type Place = { department: string; region: string; district: string };

/** 정해 둔 목록에 없는 값은 무시한다(S1-2). 시·군·구는 고른 시·도에 있는 것만 받는다. */
export function readPlace(query: Pick<URLSearchParams, "get">): Place {
  const known = (list: readonly string[], value: string | null) => (value && list.includes(value) ? value : "");
  const region = known(Object.keys(REGIONS), query.get("region"));
  return { department: known(DEPARTMENTS, query.get("dept")), region, district: known(REGIONS[region] ?? [], query.get("district")) };
}

export const placeQuery = ({ department, region, district }: Place) => new URLSearchParams(Object.entries({ dept: department, region, district }).filter(([, value]) => value));

export const areaOf = ({ region, district }: Place) => [region, district].filter(Boolean).join(" ");

/** 네이버에는 지역과 진료과만 보낸다(P7-2). */
export const queryOf = (place: Place) => `${areaOf(place)} ${place.department}`.trim();

const search = (words: string) => `https://map.naver.com/p/search/${encodeURIComponent(words)}`;
export const mapUrl = (place: Place) => search(queryOf(place));

/** 같은 이름의 병원이 많아 건물 번호까지 함께 찾는다. 층과 건물 이름은 검색을 방해해 뺀다. */
export const hospitalUrl = ({ name, address }: { name: string; address: string }) => search(`${name} ${address.match(/^.*?\d+(-\d+)?(?=\s|$)/)?.[0] ?? address}`);
