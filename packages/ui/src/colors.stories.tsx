import type { Meta, StoryObj } from "@storybook/react-vite";
import tokens from "./tokens.css?raw";

const meta: Meta = { title: "기초/색" };
export default meta;

const colors = [...tokens.matchAll(/--color-([a-z-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => ({ name, value }));

export const Colors: StoryObj = {
  name: "전체",
  render: () => (
    <ul className="grid gap-3 md:grid-cols-2">
      {colors.map(({ name, value }) => (
        <li key={name} className="flex items-center gap-3">
          <span className="size-12 rounded-card border border-border" style={{ background: `var(--color-${name})` }} />
          <span>
            <span className="block font-bold">{name}</span>
            <span className="text-caption text-text-sub">{value}</span>
          </span>
        </li>
      ))}
    </ul>
  ),
};
