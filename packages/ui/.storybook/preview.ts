import type { Preview } from "@storybook/react-vite";
import "./preview.css";

const preview: Preview = {
  parameters: {
    a11y: { test: "error" },
    options: { storySort: { order: ["기초", "부품", "화면 틀"] } },
  },
};

export default preview;
