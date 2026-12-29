import type { ReactNode } from "react";
import { Heading, Text } from "../text/text";

export type StateMessageProps = {
  title: string;
  description?: string;
  /** 화면 전체를 대신하면 1, 화면의 한 부분이면 2. */
  level?: 1 | 2;
  /** 화면을 연 뒤에 바뀐 결과면 켠다. */
  live?: boolean;
  action?: ReactNode;
};

/** 결과가 없거나 실패했을 때 내용이 있던 자리에 보여 준다. */
export function StateMessage({ title, description, level = 2, live, action }: StateMessageProps) {
  return (
    <div role={live ? "status" : undefined} className="flex flex-col items-center gap-6 rounded-card bg-surface px-5 py-12 text-center">
      <div className="flex flex-col gap-1">
        <Heading level={level}>{title}</Heading>
        {description && <Text>{description}</Text>}
      </div>
      {action}
    </div>
  );
}
