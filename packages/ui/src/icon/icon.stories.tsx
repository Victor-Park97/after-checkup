import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, ICON_NAMES } from "./icon";

const meta: Meta = { title: "기초/아이콘" };
export default meta;

export const All: StoryObj = {
  name: "전체",
  render: () => (
    <ul className="flex flex-wrap gap-6">
      {ICON_NAMES.map((name) => (
        <li key={name} className="flex flex-col items-center gap-1 text-caption text-text-sub">
          <Icon name={name} size="large" />
          {name}
        </li>
      ))}
    </ul>
  ),
};
