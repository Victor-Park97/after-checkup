"use client";

import { Button, Notice, Skeleton, StateMessage } from "@bodylog/ui";
import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Shell } from "@/components/shell";
import { ExamForm } from "./exam-form";
import { MyResults } from "./my-results";
import { withExam, type Exam, type Mine } from "./record";
import { clearMine, readMine, saveMine, useMine } from "./store";

type Writing = { editing?: number } | null;

export function MyPage() {
  const saved = useMine();
  const [writing, setWriting] = useState<Writing>(null);
  const [shown, setShown] = useState<number>();

  const loading = saved.status === "loading";
  const view = loading ? "loading" : writing || saved.status === "empty" ? "form" : saved.status;
  const screen = useNewTitle(view);

  const save = (sex: Mine["sex"], exam: Exam) => {
    // 적는 동안 다른 탭에서 저장한 연도를 덮어쓰지 않게 지금 저장된 것에 더한다.
    const now = readMine();
    saveMine(withExam(now.status === "ok" ? now.mine : null, sex, exam, writing?.editing));
    setShown(exam.year);
    setWriting(null);
  };

  if (loading || view === "form")
    return (
      <Page screen={screen}>
        {loading && <Loading />}
        <div className={loading ? "flex flex-col gap-8 in-data-saved:hidden" : "contents"}>
          <ExamForm
            ready={!loading}
            mine={saved.status === "ok" ? saved.mine : null}
            editing={writing?.editing}
            // 적기 시작하면 다른 탭에서 저장해도 이 화면을 유지한다(S12-15).
            onStart={() => !writing && setWriting({})}
            onSave={save}
            onCancel={() => setWriting(null)}
          />
        </div>
      </Page>
    );
  if (saved.status === "ok")
    return (
      <Page screen={screen} wide>
        <MyResults
          key={shown}
          mine={saved.mine}
          kept={saved.kept}
          first={shown}
          onEdit={(editing) => setWriting({ editing })}
          onAdd={() => setWriting({})}
          onClear={() => {
            clearMine();
            setShown(undefined);
          }}
        />
      </Page>
    );
  return (
    <Page screen={screen}>
      <StateMessage level={1} title="저장된 결과를 읽을 수 없어요" description="다른 버전에서 저장했거나 내용이 바뀌었어요." action={<Button onClick={clearMine}>지우고 다시 적기</Button>} />
    </Page>
  );
}

/** 저장된 결과가 있으면 양식 대신 자리 표시를 보여 준다. 있는지는 `app/my/page.tsx`가 화면을 그리기 전에 표시한다. */
function Loading() {
  return (
    <>
      <div className="hidden in-data-saved:block">
        <Skeleton shape="card" count={3} />
      </div>
      {/* JavaScript를 받지 못하면 이 상태에 머문다. 곧 열릴 때는 보이지 않게 늦게 나타난다(S12-16). */}
      <div className="fixed inset-x-0 top-header z-10 mx-auto max-w-read animate-late px-5 md:px-8">
        <div className="rounded-control shadow-float">
          <Notice>화면이 계속 열리지 않으면 새로고침해 주세요. 이 화면은 JavaScript가 필요해요</Notice>
        </div>
      </div>
    </>
  );
}

function Page({ screen, wide, children }: { screen: Ref<HTMLDivElement>; wide?: boolean; children: ReactNode }) {
  return (
    <div ref={screen}>
      <Shell current="/my" tint wide={wide}>
        {children}
      </Shell>
    </div>
  );
}

/** 주소가 그대로여서 화면이 바뀌어도 브라우저가 알리지 않는다. 제목으로 초점을 옮겨 읽게 한다(S2-8). */
function useNewTitle(view: string) {
  const screen = useRef<HTMLDivElement>(null);
  const before = useRef(view);
  useEffect(() => {
    if (before.current === view) return;
    const opened = before.current === "loading";
    before.current = view;
    if (opened) return;
    window.scrollTo(0, 0);
    screen.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [view]);
  return screen;
}
