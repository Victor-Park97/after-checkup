import "server-only";

// 테스트에서 가짜 네이버 서버로 바꿀 때만 환경 변수를 쓴다.
const ORIGIN = () => process.env.NAVER_SEARCH_ORIGIN ?? "https://naverapihub.apigw.ntruss.com";
const TIMEOUT_MS = 5000;

export type Hospital = { name: string; kind: string; address: string };

const text = (value: unknown) =>
  String(value ?? "")
    .replace(/<\/?b>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&amp;", "&");

/** 네이버 지역 검색의 앞 5곳. 순서를 바꾸거나 골라내지 않고 저장하지도 않는다(P7-1). 받지 못하면 null이다. */
export async function findHospitals(query: string): Promise<Hospital[] | null> {
  const id = process.env.NAVER_SEARCH_CLIENT_ID;
  const secret = process.env.NAVER_SEARCH_CLIENT_SECRET;
  if (!id || !secret) return null;
  try {
    const response = await fetch(`${ORIGIN()}/search/v1/local?${new URLSearchParams({ query, display: "5", format: "json" })}`, {
      headers: { "X-NCP-APIGW-API-KEY-ID": id, "X-NCP-APIGW-API-KEY": secret },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return null;
    const { items } = await response.json();
    if (!Array.isArray(items)) return null;
    return items.map((item) => ({ name: text(item.title), kind: text(item.category).split(">").at(-1)!, address: text(item.roadAddress || item.address) }));
  } catch {
    return null;
  }
}
