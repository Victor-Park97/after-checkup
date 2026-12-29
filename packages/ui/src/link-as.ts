import type { ElementType } from "react";

/** `as`에 Next의 Link를 넘기면 화면 전체를 새로 받지 않고 옮긴다. */
export type LinkAs = { href: string; as?: ElementType };
