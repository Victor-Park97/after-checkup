import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox, Row } from "..";

const meta: Meta = { title: "부품/Checkbox" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "끔, 켬",
  render: () => (
    <Row>
      <Checkbox label="고혈압" />
      <Checkbox label="당뇨병" defaultChecked />
    </Row>
  ),
};
