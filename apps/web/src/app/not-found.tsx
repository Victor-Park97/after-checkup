import { ButtonLink, StateMessage } from "@bodylog/ui";
import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/shell";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요 | 바디로그" };

export default function NotFound() {
  return (
    <Shell>
      <StateMessage
        level={1}
        title="페이지를 찾을 수 없어요"
        description="주소를 다시 확인해 주세요."
        action={
          <ButtonLink as={Link} href="/">
            처음으로
          </ButtonLink>
        }
      />
    </Shell>
  );
}
