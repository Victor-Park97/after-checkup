import { Icon } from "../icon/icon";
import { INK, SOLID, STATUS, type Status } from "./status";

export function StatusBadge({ status }: { status: Status }) {
  const { label, tone } = STATUS[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-caption font-bold ${INK[tone]}`}>
      {status === "urgent" ? <Icon name="alert" size="small" /> : <span aria-hidden="true" className={`mr-1 size-2 rounded-full ${SOLID[tone]}`} />}
      {label}
    </span>
  );
}
