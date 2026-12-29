import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pagination } from "..";

const meta: Meta = { title: "부품/Pagination" };
export default meta;
type Story = StoryObj;

export const First: Story = {
  name: "처음",
  render: () => (
    <Pagination page={1} total={3} hrefFor={(page) => `#${page}`} />
  ),
};

export const Middle: Story = {
  name: "중간",
  render: () => (
    <Pagination page={2} total={3} hrefFor={(page) => `#${page}`} />
  ),
};

export const Last: Story = {
  name: "마지막",
  render: () => (
    <Pagination page={3} total={3} hrefFor={(page) => `#${page}`} />
  ),
};
