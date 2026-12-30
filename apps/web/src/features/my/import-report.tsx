"use client";

import { Button, Card, Heading, Notice, Stack, Text, TextField } from "@bodylog/ui";
import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { readPdf } from "./read-pdf";
import { readReport, type Report } from "./report";

type Props = {
  ready: boolean;
  /** 양식에서 고른 연도. 고르지 않았으면 0이다. */
  year: number;
  onStart: () => void;
  onRead: (report: Report) => void;
};

type State =
  | { step: "idle" | "reading" }
  | { step: "locked"; file: File; wrong: boolean }
  | { step: "problem"; message: ReactNode }
  | { step: "read"; report: Report };

const MAX_SIZE = 20 * 1024 * 1024;

export function ImportReport({ ready, year, onStart, onRead }: Props) {
  const [state, setState] = useState<State>({ step: "idle" });
  const picker = useRef<HTMLInputElement>(null);
  const outcome = useRef<HTMLDivElement>(null);
  // 휴대폰에서는 아래 메뉴에 가려 읽은 줄 모를 수 있다.
  // 새 Chrome의 scrollIntoView는 Promise를 돌려줘, 그대로 반환하면 React가 정리 함수로 불러 화면이 멈춘다.
  useEffect(() => {
    outcome.current?.scrollIntoView({ block: "center" });
  }, [state]);
  const reading = state.step === "reading";

  const read = async (file: File, password?: string) => {
    onStart();
    if (file.size > MAX_SIZE) return setState({ step: "problem", message: "20MB가 넘는 파일은 읽을 수 없어요. 다른 파일을 골라 주세요" });
    setState({ step: "reading" });
    const pdf = await readPdf(file, password);
    if (pdf.status === "locked") return setState({ step: "locked", file, wrong: pdf.wrong });
    if (pdf.status === "broken") return setState({ step: "problem", message: "PDF가 아니거나 손상된 파일이에요. 다른 파일을 골라 주세요" });
    if (pdf.status === "failed") return setState({ step: "problem", message: "PDF를 읽지 못했어요. 연결을 확인하고 다시 해 주세요" });
    const report = readReport(pdf.pages);
    if (!Object.keys(report.values).length)
      return setState({ step: "problem", message: "이 PDF에서는 수치를 읽지 못했어요. 스캔한 파일이거나 모르는 양식일 수 있어요. 국민건강보험공단에서 받은 PDF로 다시 해 보거나 아래에 직접 적어 주세요" });
    setState({ step: "read", report });
    onRead(report);
  };

  const unlock = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password") ?? "");
    if (state.step === "locked") void read(state.file, password);
  };

  return (
    <Card>
      <Stack>
        <div>
          <Heading level={2}>결과지 PDF로 채우기</Heading>
          <Text variant="caption">읽을 수 있는 수치를 아래 칸에 채워요. 못 읽은 칸은 직접 적으면 돼요. PDF는 이 브라우저 안에서만 읽고 저장하지 않아요.</Text>
        </div>
        <input
          ref={picker}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          aria-label="결과지 PDF"
          onChange={({ target }) => {
            const file = target.files?.[0];
            // 같은 파일을 다시 골라도 읽게 한다.
            target.value = "";
            if (file) void read(file);
          }}
        />
        <Button variant="secondary" full disabled={!ready} loading={reading} onClick={() => picker.current?.click()}>
          {reading ? "읽는 중" : "PDF 고르기"}
        </Button>
        {state.step === "locked" && (
          <div ref={outcome}>
            <form onSubmit={unlock}>
              <Stack>
                <TextField
                  name="password"
                  type="password"
                  label="PDF 비밀번호"
                  autoComplete="off"
                  autoFocus
                  required
                  hint="PDF를 받을 때 정했거나 안내받은 비밀번호예요. 저장하지 않아요."
                  error={state.wrong ? "비밀번호가 맞지 않아요" : undefined}
                />
                <Button type="submit" variant="secondary" full>
                  열기
                </Button>
              </Stack>
            </form>
          </div>
        )}
        {state.step === "problem" && (
          <div ref={outcome}>
            <Notice tone="caution" live>
              {state.message}
            </Notice>
          </div>
        )}
        {state.step === "read" && (
          <div ref={outcome}>
            <Notice tone="info" live>
              수치 {Object.keys(state.report.values).length}개를 읽었어요. 결과지와 같은지 확인해 주세요. 이미 적은 칸은 바꾸지 않았어요.
              {state.report.year && state.report.year !== year && ` PDF의 검진 연도는 ${state.report.year}년이에요. 고른 연도가 맞는지 봐 주세요.`}
            </Notice>
          </div>
        )}
      </Stack>
    </Card>
  );
}
