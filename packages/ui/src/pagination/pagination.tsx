import type { ElementType } from "react";
import { ButtonLink } from "../button/button";

export type PaginationProps = { page: number; total: number; hrefFor: (page: number) => string; as?: ElementType };

export function Pagination({ page, total, hrefFor, as }: PaginationProps) {
  if (total <= 1) return null;
  return (
    <nav aria-label="쪽 이동" className="grid grid-cols-3 items-center">
      <span className="justify-self-start">
        {page > 1 && (
          <ButtonLink as={as} href={hrefFor(page - 1)} variant="secondary">
            이전
          </ButtonLink>
        )}
      </span>
      <span className="text-center tabular-nums">
        <span className="font-bold">{page}</span> / {total}
      </span>
      <span className="justify-self-end">
        {page < total && (
          <ButtonLink as={as} href={hrefFor(page + 1)} variant="secondary">
            다음
          </ButtonLink>
        )}
      </span>
    </nav>
  );
}
