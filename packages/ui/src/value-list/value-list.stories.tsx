import type { Meta, StoryObj } from "@storybook/react-vite";
import { ValueList } from "..";

const meta: Meta = { title: "부품/ValueList" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "링크와 값",
  render: () => (
    <ValueList items={[{ name: "공복혈당", value: "92 mg/dL", href: "#" }, { name: "청력", value: "왼쪽 20dB, 오른쪽 25dB", href: "#" }, { name: "시력 (판정 없음)", value: "1.0" }]} />
  ),
};
