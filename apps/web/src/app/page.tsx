import { ButtonLink, CardList, Columns, Grid, InfoRow, PageHeader, Stack, Text } from "@bodylog/ui";
import Link from "next/link";
import { ResultFigure } from "@/components/results";
import { Shell } from "@/components/shell";
import { toItem } from "@/judgement/items";

const WOMAN = { sex: "female", treating: [] } as const;
const SAMPLE = [
  toItem({ test: "bloodPressure", systolic: 112, diastolic: 72 }, WOMAN),
  toItem({ test: "ggt", value: 42 }, WOMAN),
  toItem({ test: "glucose", value: 131 }, WOMAN),
];

export default function Home() {
  return (
    <Shell wide tint virtual>
      <Columns
        ratio="even"
        left={
          <div className="flex flex-col gap-8 lg:pt-12">
            <PageHeader
              hero
              title={
                <>
                  건강검진 결과,
                  <br />
                  이제 뭘 하면 될까요?
                </>
              }
              description="어려운 결과지를 읽기 쉽게 정리하고, 다음에 할 일을 알려 드려요."
            />
            <div className="flex flex-col gap-2 md:flex-row">
              <ButtonLink as={Link} href="/my">
                내 결과 넣어 보기
              </ButtonLink>
              <ButtonLink as={Link} href="/login" variant="secondary">
                예시 결과 보기
              </ButtonLink>
            </div>
          </div>
        }
        right={
          <div className="text-center">
            <ResultFigure sex="female" items={SAMPLE} />
            <Text variant="caption">가상으로 만든 결과예요</Text>
          </div>
        }
      />
      <Stack>
        <Grid columns={3}>
          <CardList>
            <InfoRow icon="results" title="결과를 쉬운 말로">
              연도별로 무엇이 달라졌는지 함께 보여 드려요
            </InfoRow>
          </CardList>
          <CardList>
            <InfoRow icon="calendar" title="다음에 할 일">
              항목마다 하나씩, 급한 것부터 알려 드려요
            </InfoRow>
          </CardList>
          <CardList>
            <InfoRow icon="cost" title="첫 진료비 지원">
              받을 수 있는지와 기한을 확인해 드려요
            </InfoRow>
          </CardList>
        </Grid>
      </Stack>
    </Shell>
  );
}
