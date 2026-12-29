import type { Meta, StoryObj } from "@storybook/react-vite";
import { RangeBar } from "..";

const meta: Meta = { title: "부품/RangeBar" };
export default meta;
type Story = StoryObj;

export const Inside: Story = {
  name: "구간 안",
  render: () => (
    <RangeBar current={1} value={113} bands={[{ status: "normal", to: 100, range: "100 미만" }, { status: "borderline", from: 100, to: 126, range: "100~125" }, { status: "suspected", from: 126, range: "126 이상" }]} />
  ),
};

export const Edge: Story = {
  name: "경계값",
  render: () => (
    <RangeBar current={2} value={126} bands={[{ status: "normal", to: 100, range: "100 미만" }, { status: "borderline", from: 100, to: 126, range: "100~125" }, { status: "suspected", from: 126, range: "126 이상" }]} />
  ),
};

export const Outside: Story = {
  name: "범위 밖",
  render: () => (
    <RangeBar current={2} value={900} bands={[{ status: "normal", to: 100, range: "100 미만" }, { status: "borderline", from: 100, to: 126, range: "100~125" }, { status: "suspected", from: 126, range: "126 이상" }]} />
  ),
};

export const Middle: Story = {
  name: "정상이 가운데",
  render: () => (
    <RangeBar current={1} value={22} bands={[{ status: "borderline", label: "저체중", to: 18.5, range: "18.5 미만" }, { status: "normal", from: 18.5, to: 25, range: "18.5~24.9" }, { status: "borderline", label: "과체중", from: 25, to: 30, range: "25~29.9" }, { status: "suspected", label: "비만", from: 30, range: "30 이상" }]} />
  ),
};
