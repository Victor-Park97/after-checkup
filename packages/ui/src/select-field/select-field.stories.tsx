import type { Meta, StoryObj } from "@storybook/react-vite";
import { Grid, SelectField } from "..";

const meta: Meta = { title: "부품/SelectField" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "고르기 전, 고름, 오류",
  render: () => (
    <Grid>
      <SelectField label="지역" options={[{ value: "a", label: "마포구" }]} />
      <SelectField label="진료과" defaultValue="a" options={[{ value: "a", label: "내과" }]} />
      <SelectField label="지역" options={[]} error="지역을 골라 주세요" />
    </Grid>
  ),
};
