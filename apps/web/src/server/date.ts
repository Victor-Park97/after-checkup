import "server-only";

/** 한국시간의 오늘. `2027-03-31`처럼 써서 글자로 앞뒤를 비교할 수 있다. */
export const koreanDate = (now: Date) => new Intl.DateTimeFormat("sv", { timeZone: "Asia/Seoul" }).format(now);
