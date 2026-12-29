import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, ButtonLink, Row, Stack } from "..";

const meta: Meta = { title: "부품/Button" };
export default meta;
type Story = StoryObj;

export const Variants: Story = {
  name: "종류",
  render: () => (
    <Row>
      <Button>주요</Button>
      <Button variant="secondary">보조</Button>
      <Button variant="quiet">글자만</Button>
    </Row>
  ),
};

export const States: Story = {
  name: "처리 중, 사용 못 함",
  render: () => (
    <Row>
      <Button loading>시작하는 중</Button>
      <Button disabled>사용 못 함</Button>
      <Button variant="secondary" disabled>사용 못 함</Button>
    </Row>
  ),
};

export const Small: Story = {
  name: "작은 버튼",
  render: () => (
    <Row>
      <Button size="small" variant="quiet">바꾸기</Button>
      <Button size="small" variant="secondary" icon="phone">전화</Button>
    </Row>
  ),
};

export const Links: Story = {
  name: "링크",
  render: () => (
    <Stack>
      <ButtonLink href="#" full>병원 찾기</ButtonLink>
      <ButtonLink href="#" variant="secondary" external>지도에서 보기</ButtonLink>
    </Stack>
  ),
};
