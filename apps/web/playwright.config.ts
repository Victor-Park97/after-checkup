import { randomBytes } from "node:crypto";
import { defineConfig, devices } from "@playwright/test";

// 테스트가 만료된 쿠키를 직접 만들 수 있게 같은 값을 나눠 쓴다. 저장소에는 넣지 않는다.
process.env.SESSION_SECRET = process.env.E2E_SECRET ??= randomBytes(32).toString("base64");

const FAKE_NAVER = "http://localhost:3199";

/** 빌드한 앱을 띄워 확인한다. 먼저 `npm run build`가 필요하다. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 2,
  timeout: 15_000,
  forbidOnly: !!process.env.CI,
  reporter: "list",
  use: { baseURL: "http://localhost:3100", locale: "ko-KR", trace: "retain-on-failure" },
  projects: [
    { name: "chromium", use: devices["Desktop Chrome"] },
    { name: "webkit", use: devices["Desktop Safari"] },
  ],
  webServer: [
    { command: "node e2e/fake-naver.mjs", port: 3199 },
    {
      command: "npx next start -p 3100",
      port: 3100,
      env: {
        SESSION_SECRET: process.env.SESSION_SECRET,
        NAVER_LOGIN_CLIENT_ID: "test-id",
        NAVER_LOGIN_CLIENT_SECRET: "test-secret",
        NAVER_LOGIN_ORIGIN: FAKE_NAVER,
        NAVER_API_ORIGIN: FAKE_NAVER,
        NAVER_SEARCH_CLIENT_ID: "test-id",
        NAVER_SEARCH_CLIENT_SECRET: "test-secret",
        NAVER_SEARCH_ORIGIN: FAKE_NAVER,
      },
    },
  ],
});
