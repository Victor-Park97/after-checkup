import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Notice, Stack } from "..";

const meta: Meta = { title: "부품/Notice" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "종류와 버튼",
  render: () => (
    <Stack>
      <Notice>방문 전 전화로 확인하세요.</Notice>
      <Notice tone="info">먼저 체험할 인물을 골라 주세요.</Notice>
      <Notice tone="caution">오래된 목록일 수 있어요.</Notice>
      <Notice tone="danger" action={<Button variant="secondary">다시 시도</Button>}>체험을 끝내지 못했어요.</Notice>
    </Stack>
  ),
};
