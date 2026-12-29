import { expect, test } from "@playwright/test";
import { expectGoodLook } from "./look";

test("P7-2 S7-3 S7-4 고른 지역과 진료과만 네이버 지도로 보낸다", async ({ page, context }) => {
  await context.route("https://map.naver.com/**", (route) => route.fulfill({ body: "지도", contentType: "text/html; charset=utf-8" }));
  await page.goto("/hospitals");
  await expect(page.getByRole("button", { name: "진료과를 골라 주세요" })).toBeDisabled();
  await page.getByLabel("진료과").selectOption("내과");
  await expect(page.getByLabel("시·군·구")).toHaveCount(0);
  await page.getByLabel("시·도").selectOption("부산광역시");
  await page.getByLabel("시·군·구").selectOption("해운대구");
  await page.getByLabel("시·도").selectOption("서울특별시");
  await expect(page.getByLabel("시·군·구")).toHaveValue("");
  await page.getByLabel("시·군·구").selectOption("강남구");
  await expectGoodLook(page);
  await expect(page).toHaveURL(`/hospitals?${new URLSearchParams({ dept: "내과", region: "서울특별시", district: "강남구" })}`);
  await page.reload();
  const asked = context.waitForEvent("request", (request) => request.url().startsWith("https://map.naver.com"));
  await page.getByRole("link", { name: "네이버 지도에서 서울특별시 강남구 내과 찾기" }).click();
  const request = await asked;
  expect(decodeURIComponent(request.url())).toBe("https://map.naver.com/p/search/서울특별시 강남구 내과");
  expect(await request.headerValue("referer")).toBeNull();
});

test("S1-2 주소에 모르는 값이 있으면 무시한다", async ({ page }) => {
  await page.goto("/hospitals?dept=<script>&region=도쿄");
  await expect(page.getByLabel("진료과")).toHaveValue("");
  await expect(page.getByLabel("시·도")).toHaveValue("");
});

test("S6-1 S10-3 비용 안내에서 병원 찾기로 가고, 메뉴로 네 화면을 오간다", async ({ page }) => {
  await page.goto("/guide/cost");
  await expectGoodLook(page);
  await page.locator("main").getByRole("link", { name: "병원 찾기" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("어떤 진료를 찾으세요?");
  await expectGoodLook(page);
  await expect(page.locator("header").getByRole("link")).toHaveText(["바디로그", "내 결과", "예시 결과", "병원 찾기", "비용 안내"]);
});

test("키보드만으로 내 결과에서 병원 찾기까지 간다", async ({ page, browserName }) => {
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.addInitScript(() => localStorage.setItem("bodylog.my", JSON.stringify({ version: 1, sex: "male", exams: [{ year: 2026, treating: [], values: { glucose: 131 } }] })));
  await page.goto("/my");
  const link = page.locator("main").getByRole("link", { name: /병원 찾기/ });
  await link.waitFor();
  for (let i = 0; i < 30 && !(await link.evaluate((node) => node === document.activeElement)); i++) await page.keyboard.press(tab);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/hospitals");
});
