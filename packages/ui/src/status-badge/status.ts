export const STATUSES = ["urgent", "suspected", "hold", "unknown", "noCriteria", "borderline", "treating", "normal", "notTaken"] as const;
export type Status = (typeof STATUSES)[number];

export type Tone = "good" | "caution" | "danger" | "info" | "neutral";

/** 상태의 이름과 색은 여기에서만 연결한다(D1-3). */
export const STATUS: Record<Status, { label: string; tone: Tone }> = {
  urgent: { label: "빠른 진료 권장", tone: "danger" },
  suspected: { label: "질환 의심", tone: "danger" },
  hold: { label: "판정 보류", tone: "neutral" },
  unknown: { label: "확인할 수 없음", tone: "neutral" },
  noCriteria: { label: "기준 없음", tone: "neutral" },
  borderline: { label: "경계", tone: "caution" },
  treating: { label: "치료 중", tone: "info" },
  normal: { label: "정상", tone: "good" },
  notTaken: { label: "검사 안 함", tone: "neutral" },
};

export const INK: Record<Tone, string> = {
  good: "text-good",
  caution: "text-caution",
  danger: "text-danger",
  info: "text-info",
  neutral: "text-neutral",
};

export const SOFT: Record<Tone, string> = {
  good: "bg-good-soft",
  caution: "bg-caution-soft",
  danger: "bg-danger-soft",
  info: "bg-info-soft",
  neutral: "bg-neutral-soft",
};

export const SOLID: Record<Tone, string> = {
  good: "bg-good",
  caution: "bg-caution",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-neutral",
};
