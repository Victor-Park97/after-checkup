import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { SegmentedButtons, SegmentedLinks } from "..";

const meta: Meta = { title: "부품/SegmentedControl" };
export default meta;

export const Links: StoryObj = {
  name: "연도 네 개",
  render: () => <SegmentedLinks label="연도" current="2026" items={["2020", "2022", "2024", "2026"].map((label) => ({ label, href: "#" }))} />,
};

function ViewSwitch() {
  const [view, setView] = useState<"list" | "map">("list");
  return <SegmentedButtons label="보기" value={view} onChange={setView} items={[{ label: "목록", value: "list" }, { label: "지도", value: "map" }]} />;
}

export const Buttons: StoryObj = { name: "목록과 지도", render: () => <ViewSwitch /> };
