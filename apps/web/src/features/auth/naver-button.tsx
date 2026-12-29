import styles from "./naver-button.module.css";

/** 색과 로고는 네이버가 정한 것이라 디자인 토큰을 쓰지 않는다. */
export function NaverButton({ href }: { href: string }) {
  return (
    // 미리 불러오면 누르기 전에 로그인이 시작되므로 Link를 쓰지 않는다.
    <a href={href} className={`${styles.button} flex min-h-control w-full items-center justify-center gap-3 rounded-control px-5 font-bold`}>
      <svg viewBox="0 0 20 20" aria-hidden="true" className="size-4">
        <path fill="currentColor" d="M13.6 10.7 6.1 0H0v20h6.4V9.3L13.9 20H20V0h-6.4z" />
      </svg>
      네이버로 로그인
    </a>
  );
}
