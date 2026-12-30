import type { Meta, StoryObj } from "@storybook/react-vite";
import { Grid, TextField } from "..";

const meta: Meta = { title: "부품/TextField" };
export default meta;
type Story = StoryObj;

export const All: Story = {
  name: "비어 있음, 적음, 설명, 오류",
  render: () => (
    <Grid>
      <TextField label="공복혈당" unit="mg/dL" />
      <TextField label="신사구체여과율" unit="mL/min/1.73m²" defaultValue="92" />
      <TextField label="중성지방" unit="mg/dL" hint="PDF에서 찾지 못했어요. 결과지에 있으면 적어 주세요" />
      <TextField label="혈색소" unit="g/dL" defaultValue="13.25" error="소수 첫째 자리까지 적어 주세요" />
    </Grid>
  ),
};
