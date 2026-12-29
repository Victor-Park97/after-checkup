import { expect, test } from "@playwright/test";
import { expectGoodLook } from "./look";

test("P7-2 S7-3 S7-4 고른 지역과 진료과만 네이버 지도로 보낸다", async ({ page, context }) => {
  await context.route("https://map.naver.com/**", (route) => route.fulfill({ body: "지도", contentType: "text/html; charset=utf-8" }));
  await page.goto("/hospitals");
  await expect(page.getByRole("button", { name: "진료과를 골라 주세요" })).toBeDisabled();
  await page.getByLabel("진료과").selectOption("내과");
  await expect(page.getByRole("link", { name: "네이버 지도에서 내 주변 내과 찾기" })).toBeVisible();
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
  await page.getByRole("link", { name: "네이버 지도에서 더 보기" }).click();
  const request = await asked;
  expect(decodeURIComponent(request.url())).toBe("https://map.naver.com/p/search/서울특별시 강남구 내과");
  expect(await request.headerValue("referer")).toBeNull();
});

test("S7-8 고른 지역의 병원 5곳을 보여 주고, 누르면 네이버 지도에서 그 병원을 연다", async ({ page, context }) => {
  await context.route("https://map.naver.com/**", (route) => route.fulfill({ body: "지도", contentType: "text/html; charset=utf-8" }));
  await page.goto(`/hospitals?${new URLSearchParams({ dept: "내과", region: "서울특별시", district: "강남구" })}`);
  const hospitals = page.locator("main").getByRole("link", { name: /시험의원/ });
  await expect(hospitals).toHaveCount(5);
  await expect(hospitals.first()).toContainText("시험의원 1내과 · 서울특별시 강남구 시험로 1 3층");
  await expectGoodLook(page);
  const opened = context.waitForEvent("page");
  await hospitals.first().click();
  expect(decodeURIComponent((await opened).url())).toBe("https://map.naver.com/p/search/시험의원 1 서울특별시 강남구 시험로 1");
});

test("S7-9 S7-10 목록을 받지 못하거나 결과가 없어도 네이버 지도로 갈 수 있다", async ({ page }) => {
  await page.goto(`/hospitals?${new URLSearchParams({ dept: "내과", region: "부산광역시" })}`);
  await expect(page.getByText("병원 목록을 불러오지 못했어요")).toBeVisible();
  await expect(page.getByRole("link", { name: "네이버 지도에서 더 보기" })).toBeVisible();
  await page.getByLabel("시·도").selectOption("경상북도");
  await expect(page.getByRole("link", { name: /시험의원/ })).toHaveCount(5);
  await page.getByLabel("시·군·구").selectOption("울릉군");
  await expect(page.getByText("이 지역에서 찾은 병원이 없어요")).toBeVisible();
  await expect(page.getByRole("link", { name: /시험의원/ })).toHaveCount(0);
});

test("P7-2 목록에 없는 지역이나 진료과로는 네이버에 묻지 않는다", async ({ request }) => {
  for (const values of [{ dept: "맛집", region: "서울특별시" }, { dept: "내과", region: "도쿄" }, { dept: "내과" }]) {
    expect((await request.get(`/hospitals/list?${new URLSearchParams(values as Record<string, string>)}`)).status()).toBe(400);
  }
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
