import type { Meta, StoryObj } from "@storybook/react-vite";
import { CardList, ResultRow } from "..";

const meta: Meta = { title: "부품/ResultRow" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "누름, 긴 이름, 상태 없음",
  render: () => (
    <CardList>
      <ResultRow href="#" name="중성지방" value="520" unit="mg/dL" status="urgent" change="처음 받은 검사예요" todo="되도록 빨리 진료받아 보세요." />
      <ResultRow href="#" name="저밀도지단백 콜레스테롤(계산하지 못해 직접 측정한 값)" value="142" unit="mg/dL" trend={[118, 126, 142]} status="borderline" change="2024년 정상 → 경계" />
      <ResultRow name="시력" value="왼쪽 1.0, 오른쪽 0.8" />
    </CardList>
  ),
};
