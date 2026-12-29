import type { Meta, StoryObj } from "@storybook/react-vite";
import { Skeleton, Stack } from "..";

const meta: Meta = { title: "부품/Skeleton" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "줄, 카드",
  render: () => (
    <Stack gap="section">
      <Skeleton count={3} />
      <Skeleton shape="card" count={2} />
    </Stack>
  ),
};
