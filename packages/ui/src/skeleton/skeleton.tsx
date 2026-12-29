const LINE = "h-4 rounded-small bg-neutral-soft";

/** 실제 내용과 같은 자리를 차지해, 내용이 들어올 때 화면이 밀리지 않게 한다. */
export function Skeleton({ shape = "line", count = 1 }: { shape?: "line" | "card"; count?: number }) {
  return (
    <div role="status" className="flex animate-pulse flex-col gap-3">
      <span className="sr-only">불러오는 중</span>
      {Array.from({ length: count }, (_, i) =>
        shape === "line" ? (
          <div key={i} className={LINE} />
        ) : (
          <div key={i} className="flex flex-col gap-3 rounded-card bg-surface p-5">
            <div className={`${LINE} w-1/3`} />
            <div className={`${LINE} w-2/3`} />
          </div>
        ),
      )}
    </div>
  );
}
