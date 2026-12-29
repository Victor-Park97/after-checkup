import { Button, Text } from "@bodylog/ui";
import type { Person } from "@/data/people";
import type { Session } from "@/server/token";
import { SessionWatch } from "./session-watch";

export function Account({ person, session }: { person: Person; session: Session }) {
  const demo = session.via === "demo";
  return (
    <form action="/logout" method="post" className="flex items-center">
      <SessionWatch id={session.id} />
      {demo && (
        <Text as="span" variant="label">
          {person.label} 예시
        </Text>
      )}
      <Button type="submit" size="small" variant="quiet">
        {demo ? "끝내기" : "로그아웃"}
      </Button>
    </form>
  );
}
