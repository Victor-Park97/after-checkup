import { Button, Text } from "@bodylog/ui";
import type { Session } from "@/server/token";
import { SessionWatch } from "./session-watch";

export function Account({ label, session }: { label: string; session: Session }) {
  return (
    <form action="/logout" method="post" className="flex items-center">
      <SessionWatch id={session.id} />
      <Text as="span" variant="label">
        {label} 예시
      </Text>
      <Button type="submit" size="small" variant="quiet">
        {session.via === "demo" ? "끝내기" : "로그아웃"}
      </Button>
    </form>
  );
}
