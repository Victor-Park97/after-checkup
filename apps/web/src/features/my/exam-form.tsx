"use client";

import { Button, Card, CardList, Checkbox, Grid, InfoRow, Notice, PageHeader, Row, SelectField, Stack, TextField } from "@bodylog/ui";
import { useEffect, useRef, useState, type ReactNode, type SubmitEvent } from "react";
import { BLOOD_FIELDS, BODY_FIELDS, TREATING, fieldOf, koreanYear, readForm, type Errors, type Exam, type Field, type Mine } from "./record";
import { readMine } from "./store";

type Props = {
  /** 화면을 열 때 저장돼 있던 결과. 적는 동안 다른 탭에서 바뀌어도 적던 내용을 지키려고 다시 받지 않는다(S12-15). */
  mine: Mine | null;
  /** 고칠 연도. 없으면 새로 적는다. */
  editing?: number;
  onStart: () => void;
  onSave: (sex: Mine["sex"], exam: Exam) => void;
  onCancel: () => void;
};

const YEARS_BACK = 10;

export function ExamForm({ mine: current, editing, onStart, onSave, onCancel }: Props) {
  const [mine] = useState(current);
  const [year, setYear] = useState(`${editing ?? ""}`);
  const [errors, setErrors] = useState<Errors>({});
  const form = useRef<HTMLFormElement>(null);
  const recorded = mine?.exams.map((exam) => exam.year) ?? [];
  const loaded = mine?.exams.find((exam) => exam.year === (editing ?? Number(year)));

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-form-error]")?.focus();
  }, [errors]);

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const read = readForm(new FormData(event.currentTarget));
    if (read.errors) setErrors(read.errors);
    else if (!recorded.includes(read.exam.year) && isSavedYear(read.exam.year)) setErrors({ year: "다른 탭에서 이미 적은 연도예요. 다른 연도를 골라 주세요" });
    else onSave(read.sex, read.exam);
  };

  const field = (name: Field) => {
    const { label, unit, digits } = fieldOf(name);
    return <TextField key={name} name={name} label={label} unit={unit} inputMode={digits === 0 ? "numeric" : "decimal"} autoComplete="off" defaultValue={loaded?.values[name]} error={errors[name]} />;
  };

  return (
    <>
      <PageHeader
        title={editing ? `${editing}년 결과 고치기` : mine ? "다른 연도 추가" : "내 결과를 적어 주세요"}
        description="결과지에 있는 항목만 적으면 돼요. 성인 일반검진 기준이에요. 임신 중이면 기준이 달라 맞지 않아요."
      />
      <CardList>
        <InfoRow icon="lock" title="이 브라우저에만 저장돼요">
          서버로 보내지 않아 운영자도 볼 수 없어요. 같은 브라우저를 쓰는 사람은 볼 수 있고, 기기를 바꾸거나 브라우저가 지우면 사라져요.
        </InfoRow>
      </CardList>
      <form ref={form} onInput={onStart} onSubmit={submit} noValidate>
        <Stack gap="section">
          <Stack>
            <Card>
              <Grid>
                <SelectField
                  name="sex"
                  label="성별 (기준이 달라요)"
                  defaultValue={mine?.sex}
                  options={[
                    { value: "female", label: "여성" },
                    { value: "male", label: "남성" },
                  ]}
                  error={errors.sex}
                />
                <SelectField name="year" label="검진 연도" value={year} onChange={(event) => setYear(event.target.value)} options={yearOptions(recorded, editing)} error={errors.year} />
              </Grid>
            </Card>
            {!editing && loaded && <Notice live>이미 적은 연도라 그 내용을 불러왔어요</Notice>}
          </Stack>
          <Stack gap="section" key={loaded?.year ?? "new"}>
            <Fields legend="약을 먹고 있는 병">
              <Row>
                {TREATING.map(({ value, label }) => (
                  <Checkbox key={value} name="treating" value={value} label={label} defaultChecked={loaded?.treating.includes(value)} />
                ))}
              </Row>
            </Fields>
            <Fields legend="몸과 혈압">
              <Grid>{BODY_FIELDS.map(field)}</Grid>
            </Fields>
            <Fields legend="혈액검사">
              <Grid>{BLOOD_FIELDS.map(field)}</Grid>
            </Fields>
          </Stack>
          {errors.form && (
            <div tabIndex={-1} data-form-error="">
              <Notice tone="danger" live>
                {errors.form}
              </Notice>
            </div>
          )}
          <Stack>
            <Button type="submit" full>
              결과 보기
            </Button>
            {mine && (
              <Button full variant="quiet" onClick={onCancel}>
                취소
              </Button>
            )}
          </Stack>
        </Stack>
      </form>
    </>
  );
}

function Fields({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-section font-bold">{legend}</legend>
      <Card>{children}</Card>
    </fieldset>
  );
}

function isSavedYear(year: number) {
  const now = readMine();
  return now.status === "ok" && now.mine.exams.some((exam) => exam.year === year);
}

/** 고칠 때는 이미 적은 다른 연도를 뺀다. 고르면 그 연도의 기록이 지워지기 때문이다. */
function yearOptions(recorded: number[], editing?: number) {
  const now = koreanYear(new Date());
  const recent = Array.from({ length: YEARS_BACK + 1 }, (_, i) => now - i);
  const years = editing ? [...recent.filter((year) => !recorded.includes(year)), editing] : recent;
  return years.sort((a, b) => b - a).map((year) => ({ value: `${year}`, label: `${year}년` }));
}
