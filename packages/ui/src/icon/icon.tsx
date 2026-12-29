const PATHS = {
  back: "M15 5l-7 7 7 7",
  next: "M9 5l7 7-7 7",
  down: "M5 9l7 7 7-7",
  alert: "M12 8v5M12 16.5v.01M12 3.5l9 16H3z",
  info: "M12 11v5.5M12 7.5v.01M12 3a9 9 0 100 18 9 9 0 000-18z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  external: "M10 5H5v14h14v-5M14 5h5v5M19 5l-8 8",
  phone: "M6 3h3l2 5-2.5 1.5a11 11 0 006 6L16 13l5 2v3a3 3 0 01-3 3A15 15 0 013 6a3 3 0 013-3z",
  results: "M7 3h10a2 2 0 012 2v14a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2zM9 8h6M9 12h6M9 16h3",
  hospital: "M4 21V8l8-5 8 5v13zM12 9v6M9 12h6",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3",
  calendar: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
  person: "M12 12a4 4 0 100-8 4 4 0 000 8zM4.5 20a7.5 7.5 0 0115 0",
  pin: "M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  cost: "M3 7h18v11H3zM3 11h18M7 15h3",
};

export type IconName = keyof typeof PATHS;
export const ICON_NAMES = Object.keys(PATHS) as IconName[];

/** 뜻은 항상 옆의 글자로 전하므로 화면낭독기에는 숨긴다. */
export function Icon({ name, size = "medium", inline }: { name: IconName; size?: "small" | "medium" | "large"; inline?: boolean }) {
  const box = { small: "size-4", medium: "size-5", large: "size-6" }[size];
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${box} shrink-0 ${inline ? "ml-1 inline align-[-0.125em]" : ""}`}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
