import type { Meta, StoryObj } from "@storybook/react-vite";
import { TrendChart } from "..";

const meta: Meta = { title: "부품/TrendChart" };
export default meta;
type Story = StoryObj;

export const Two: Story = {
  name: "두 번",
  render: () => (
    <TrendChart label="연도별 공복혈당" years={[2024, 2026]} series={[{ name: "공복혈당", values: [98, 113] }]} />
  ),
};

export const Gap: Story = {
  name: "빠진 연도",
  render: () => (
    <TrendChart label="연도별 공복혈당" years={[2020, 2022, 2024, 2026]} series={[{ name: "공복혈당", values: [96, null, 121, 128] }]} />
  ),
};

export const Same: Story = {
  name: "같은 값",
  render: () => (
    <TrendChart label="연도별 요단백" years={[2022, 2024, 2026]} series={[{ name: "값", values: [80, 80, 80] }]} />
  ),
};

export const Pair: Story = {
  name: "값 두 개",
  render: () => (
    <TrendChart label="연도별 혈압" years={[2022, 2024, 2026]} series={[{ name: "위 혈압", values: [136, 142, 138] }, { name: "아래 혈압", values: [84, 88, 86] }]} />
  ),
};
