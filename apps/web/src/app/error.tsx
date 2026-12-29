"use client";

import { Button, StateMessage } from "@bodylog/ui";
import { useOffline } from "next/offline";
import { Shell } from "@/components/shell";

const reload = () => location.reload();

export default function PageError({ error }: { error: Error }) {
  const offline = useOffline();
  // 새로 배포하면 이전 화면이 찾는 파일이 없어진다. 끊겨서 받지 못한 것과 이름이 같다.
  const outdated = error.name === "ChunkLoadError" && !offline;
  return (
    <Shell>
      {outdated ? (
        <StateMessage level={1} title="새 버전이 있어요" description="새로고침하면 이어서 볼 수 있어요." action={<Button onClick={reload}>새로고침</Button>} />
      ) : (
        <StateMessage
          level={1}
          title="지금은 이 화면을 볼 수 없어요"
          description={offline ? "인터넷에 연결한 뒤 다시 시도해 주세요." : "잠시 뒤 다시 시도해 주세요. 다시 로그인해도 해결되지 않아요."}
          action={<Button onClick={reload}>다시 시도</Button>}
        />
      )}
    </Shell>
  );
}
