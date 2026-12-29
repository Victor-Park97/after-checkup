import type { Meta, StoryObj } from "@storybook/react-vite";
import { Disclosure, Stack, ValueList } from "..";

const meta: Meta = { title: "부품/Disclosure" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "접힘, 펼침",
  render: () => (
    <Stack>
      <Disclosure summary="정상 12개 보기">내용</Disclosure>
      <Disclosure summary="이번에 받지 않은 검사 2개" open>
        <ValueList items={[{ name: "혈색소", value: "2024년 정상", href: "#" }, { name: "골밀도", value: "2022년 정상", href: "#" }]} />
      </Disclosure>
    </Stack>
  ),
};
