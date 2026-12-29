import type { Meta, StoryObj } from "@storybook/react-vite";
import { BackLink, Heading, Metric, Stack, Text, TextLink } from "..";

const meta: Meta = { title: "기초/글자" };
export default meta;
type Story = StoryObj;

export const Sizes: Story = {
  name: "종류",
  render: () => (
    <Stack>
      <Heading level={1}>화면 제목 28</Heading>
      <Heading level={2}>묶음 제목 20</Heading>
      <Heading level={3}>항목 제목 16</Heading>
      <Text>본문 16. 결과를 읽기 쉽게 정리하고 다음에 할 일을 알려 드려요.</Text>
      <Text variant="strong">강조 16</Text>
      <Text variant="caption">보조 설명 14</Text>
      <Metric value="126" unit="mg/dL" />
    </Stack>
  ),
};

export const Links: Story = {
  name: "링크",
  render: () => (
    <Stack>
      <BackLink href="#">결과로 돌아가기</BackLink>
      <Text>
        자세한 기준은 <TextLink href="#">판정 기준</TextLink>에서, 원문은 <TextLink href="#" external>고시</TextLink>에서 볼 수 있어요.
      </Text>
    </Stack>
  ),
};
