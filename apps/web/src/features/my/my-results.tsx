"use client";

import { Button, CardList, Columns, Disclosure, InfoRow, Notice, PageHeader, Row, Section, SegmentedButtons, Stack, Text, TextLink, ValueList } from "@bodylog/ui";
import Link from "next/link";
import { useState } from "react";
import { ResultFigure, ResultRows, StageTally, headline, valueText } from "@/components/results";
import { SOURCES } from "@/data/criteria";
import { byUrgency } from "@/judgement/items";
import { koreanYear, toExams, type Mine } from "./record";

type Props = {
  mine: Mine;
  kept: boolean;
  /** 방금 적은 연도. */
  first?: number;
  onEdit: (year: number) => void;
  onAdd: () => void;
  onClear: () => void;
};

const OLD_AFTER = 3;

export function MyResults({ mine, kept, first, onEdit, onAdd, onClear }: Props) {
  const exams = toExams(mine);
  const years = exams.map((exam) => exam.year).sort((a, b) => a - b);
  const lastYear = years[years.length - 1];
  const [picked, setPicked] = useState(first);
  // 다른 탭에서 보던 연도를 지웠을 수 있다.
  const year = picked && years.includes(picked) ? picked : lastYear;
  const latest = year === lastYear;
  const items = exams.find((exam) => exam.year === year)?.items ?? [];
  const see = byUrgency(exams, year, items.filter(({ stage }) => stage !== "normal"));
  const normal = items.filter(({ stage }) => stage === "normal");

  return (
    <>
      {!kept && (
        <Notice tone="danger" live>
          이 브라우저에는 저장할 수 없어요. 화면을 닫으면 사라져요
        </Notice>
      )}
      <Columns
        ratio="side"
        sticky="left"
        left={
          <>
            <Stack>
              {years.length > 1 ? (
                <SegmentedButtons label="연도" value={`${year}`} onChange={(value) => setPicked(Number(value))} items={years.map((value) => ({ label: `${value}`, value: `${value}` }))} />
              ) : (
                <Text variant="label">{year}년 검진</Text>
              )}
              <PageHeader title={latest ? myHeadline(items) : `${year}년 결과예요`} />
            </Stack>
            <StageTally items={items} />
            <ResultFigure sex={mine.sex} items={items} />
          </>
        }
        right={
          <>
            {latest && koreanYear(new Date()) - lastYear >= OLD_AFTER && <Notice>오래된 결과예요. 최근 검진 결과가 있으면 추가해 주세요</Notice>}
            {see.length > 0 && (
              <Section title="먼저 볼 항목">
                <ResultRows exams={exams} year={year} items={see} todo={latest} />
              </Section>
            )}
            {normal.length > 0 && (
              <Disclosure key={year} summary={`정상 ${normal.length}개 보기`} open={!see.length}>
                <ValueList items={normal.map((item) => ({ name: item.name, value: valueText(item) }))} />
              </Disclosure>
            )}
            <CardList>
              <InfoRow as={Link} icon="cost" title="첫 진료비 지원" href="/guide/cost">
                받을 수 있는 질환과 기한을 확인해 보세요
              </InfoRow>
              <InfoRow as={Link} icon="hospital" title="병원 찾기" href="/hospitals">
                네이버 지도에서 찾아 드려요
              </InfoRow>
            </CardList>
            <Section title="내 결과 관리">
              <Row>
                <Button variant="secondary" onClick={() => onEdit(year)}>
                  {`${year}년 고치기`}
                </Button>
                <Button variant="secondary" onClick={onAdd}>
                  다른 연도 추가
                </Button>
              </Row>
              <ClearAll count={years.length} onClear={onClear} />
              <Text variant="caption">이 브라우저에만 저장돼 있어요. 네이버에서 로그아웃해도 지워지지 않아요.</Text>
            </Section>
            <Text variant="caption">
              수치는 2026년 건강검진 실시기준으로 나눴어요. 검진기관마다 기준이 다를 수 있어요. 출처:{" "}
              <TextLink href={SOURCES.screeningTable.url} external>
                {SOURCES.screeningTable.title}
              </TextLink>
            </Text>
          </>
        }
      />
    </>
  );
}

/** 판정하지 않은 값이 있으면 모두 정상이라고 말하지 않는다. */
function myHeadline(items: Parameters<typeof headline>[0]) {
  const onlyValues = items.some(({ stage }) => !stage) && items.every(({ stage }) => !stage || stage === "normal");
  return (!onlyValues && headline(items)) || "적은 값을 모아 뒀어요";
}

function ClearAll({ count, onClear }: { count: number; onClear: () => void }) {
  const [asking, setAsking] = useState<boolean>();
  if (!asking)
    return (
      <Row>
        <Button variant="quiet" size="small" autoFocus={asking === false} onClick={() => setAsking(true)}>
          모두 지우기
        </Button>
      </Row>
    );
  return (
    <Notice
      tone="caution"
      live
      action={
        <Row>
          <Button size="small" onClick={onClear}>
            모두 지우기
          </Button>
          {/* 누른 버튼이 사라지므로 초점을 옮긴다. 잘못 눌러도 지워지지 않는 쪽에 둔다. */}
          <Button size="small" variant="secondary" autoFocus onClick={() => setAsking(false)}>
            취소
          </Button>
        </Row>
      }
    >
      {`적은 결과 ${count}번을 모두 지울까요? 되돌릴 수 없어요`}
    </Notice>
  );
}
