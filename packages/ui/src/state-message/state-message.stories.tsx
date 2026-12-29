import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, StateMessage, Stack } from "..";

const meta: Meta = { title: "부품/StateMessage" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "없음, 실패",
  render: () => (
    <Stack>
      <StateMessage title="조건에 맞는 병원이 없어요" description="다른 조건을 골라 보세요." />
      <StateMessage title="목록을 불러오지 못했어요" description="고른 조건은 그대로 있어요." action={<Button>다시 시도</Button>} />
    </Stack>
  ),
};
