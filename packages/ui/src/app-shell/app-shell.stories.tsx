import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShell, Button, ButtonLink, Card, CardList, Columns, PageHeader, ResultRow, Section, Text, type MenuItem } from "..";

const menu: MenuItem[] = [
  { href: "#results", label: "결과", icon: "results" },
  { href: "#hospitals", label: "병원 찾기", icon: "hospital" },
  { href: "#cost", label: "비용 안내", icon: "cost" },
];
const brand = { href: "#", label: "서비스 이름" };
const footer = "가상 데이터이며 의료진의 진단을 대신하지 않아요";

const meta: Meta = { title: "화면 틀/AppShell", parameters: { layout: "fullscreen" } };
export default meta;
type Story = StoryObj;

export const Read: Story = {
  name: "읽는 화면",
  render: () => (
    <AppShell brand={brand} menu={menu} current="#cost" footer={footer}>
      <PageHeader title="첫 진료비 지원 안내" description="검진 뒤 첫 진료 1회의 본인부담이 없어요." />
      <Card><Text>내용</Text></Card>
      <ButtonLink href="#">병원 찾기</ButtonLink>
    </AppShell>
  ),
};

export const Wide: Story = {
  name: "두 칸 화면",
  render: () => (
    <AppShell
      wide
      tint
      brand={brand}
      menu={menu}
      current="#results"
      footer={footer}
      account={
        <>
          <Text as="span" variant="label">예시 결과</Text>
          <Button size="small" variant="quiet">끝내기</Button>
        </>
      }
    >
      <PageHeader title="진료가 필요한 항목이 2개 있어요" back={{ href: "#", label: "결과로 돌아가기" }} eyebrow="2026년 검진" />
      <Columns
        sticky="right"
        left={<Section title="먼저 볼 항목"><CardList><ResultRow href="#" name="공복혈당" value="128" unit="mg/dL" status="suspected" /></CardList></Section>}
        right={<Section title="다음 검진"><Card>2028년</Card></Section>}
      />
    </AppShell>
  ),
};
