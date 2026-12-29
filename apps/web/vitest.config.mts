import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const require = createRequire(import.meta.url);

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // Next 밖에서는 server-only가 항상 오류를 내므로 Next가 서버에서 쓰는 빈 파일로 바꾼다.
      "server-only": require.resolve("next/dist/compiled/server-only/empty"),
    },
  },
  test: { include: ["src/**/*.test.{ts,tsx}"], maxWorkers: 2 },
});
