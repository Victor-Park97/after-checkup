import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card, CardButton, CardLink, CardList, InfoRow, Stack, Text } from "..";

const meta: Meta = { title: "부품/Card" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "기본, 링크, 버튼, 고른 상태, 목록",
  render: () => (
    <Stack>
      <Card><Text>내용을 묶어요</Text></Card>
      <CardLink href="#">누르면 화면을 옮겨요</CardLink>
      <CardButton>누르면 골라요</CardButton>
      <CardButton selected>고른 상태</CardButton>
      <CardList>
        <InfoRow icon="calendar" title="다음 검진">2028년</InfoRow>
        <InfoRow icon="lock" title="따로 모아 둔 결과" href="#">다른 사람이 보지 않을 때 열어 보세요</InfoRow>
        <InfoRow icon="hospital" title="다른 사이트로 가는 줄" href="#" external>새 창으로 열려요</InfoRow>
      </CardList>
    </Stack>
  ),
};
