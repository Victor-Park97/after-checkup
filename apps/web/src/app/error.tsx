"use client";

import { Button, StateMessage } from "@bodylog/ui";
import { Shell } from "@/components/shell";

export default function PageError() {
  return (
    <Shell>
      <StateMessage
        level={1}
        title="지금은 이 화면을 볼 수 없어요"
        description="잠시 뒤 다시 시도해 주세요. 다시 로그인해도 해결되지 않아요."
        action={<Button onClick={() => location.reload()}>다시 시도</Button>}
      />
    </Shell>
  );
}
