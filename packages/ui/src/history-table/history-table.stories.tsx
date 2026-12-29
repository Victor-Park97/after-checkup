import type { Meta, StoryObj } from "@storybook/react-vite";
import { HistoryTable } from "..";

const meta: Meta = { title: "부품/HistoryTable" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "값, 긴 소견, 빠진 연도",
  render: () => (
    <HistoryTable caption="연도별 결과" rows={[{ year: 2026, value: "비활동성 폐결핵으로 보이는 음영이 있어 지난 사진과 비교가 필요함", status: "borderline" }, { year: 2024, value: null }, { year: 2022, value: "정상", status: "normal" }]} />
  ),
};
