import type { Meta, StoryObj } from "@storybook/react-vite";
import { Grid, TextField } from "..";

const meta: Meta = { title: "부품/TextField" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "비어 있음, 적음, 오류",
  render: () => (
    <Grid>
      <TextField label="공복혈당" unit="mg/dL" />
      <TextField label="신사구체여과율" unit="mL/min/1.73m²" defaultValue="92" />
      <TextField label="혈색소" unit="g/dL" defaultValue="13.25" error="소수 첫째 자리까지 적어 주세요" />
    </Grid>
  ),
};
