export const REGIONS = ["서울", "부산", "대구", "인천", "광주", "대전", "울산", "세종", "경기", "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주"];
export const DEPARTMENTS = ["내과", "가정의학과", "산부인과", "안과", "이비인후과", "정신건강의학과", "치과"];

/** 정해 둔 목록에 없는 값은 무시한다(S1-2). */
export const known = (list: string[], value: string | null) => (value && list.includes(value) ? value : "");

/** 네이버에는 지역과 진료과만 보낸다(P7-2). */
export const mapUrl = (region: string, department: string) => `https://map.naver.com/p/search/${encodeURIComponent([region, department].filter(Boolean).join(" "))}`;
