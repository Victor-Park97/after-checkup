import type { Meta, StoryObj } from "@storybook/react-vite";
import { Row, STATUSES, StatusBadge, TallyBar } from "..";

const meta: Meta = { title: "부품/StatusBadge" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "상태 아홉 가지",
  render: () => (
    <Row>
      {STATUSES.map((status) => (
        <StatusBadge key={status} status={status} />
      ))}
    </Row>
  ),
};

export const Tags: Story = {
  name: "상태별 개수",
  render: () => (
    <TallyBar items={[{ label: "진료", count: 3, tone: "danger" }, { label: "관리", count: 2, tone: "caution" }, { label: "치료 중", count: 0, tone: "info" }, { label: "정상", count: 19, tone: "good" }]} />
  ),
};
