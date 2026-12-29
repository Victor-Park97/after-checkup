import { expect, test, type Page } from "@playwright/test";
import { expectGoodLook } from "./look";

const title = (page: Page) => page.getByRole("heading", { level: 1 });

test("S2-5 끊기면 보던 내용을 두고 알리며, 다시 연결되면 눌러 둔 화면을 연다", async ({ page, context }) => {
  await page.goto("/hospitals");
  await expect(title(page)).toHaveText("어떤 진료를 찾으세요?");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  const notice = page.getByText("인터넷 연결을 확인해 주세요");
  await expect(notice).toBeVisible();
  await expect(title(page)).toHaveText("어떤 진료를 찾으세요?");
  await expectGoodLook(page);
  await page.getByRole("link", { name: "비용 안내" }).first().click();
  await context.setOffline(false);
  await expect(notice).toBeHidden();
  await expect(title(page)).toHaveText("첫 진료비 지원 안내");
});

test("S2-6 이전 화면의 파일을 받지 못하면 새 버전을 알리고, 누를 때만 새로고침한다", async ({ page }) => {
  await page.goto("/guide/cost");
  let loads = 0;
  page.on("load", () => loads++);
  await page.route("**/_next/static/**/*.js", (route) => route.fulfill({ status: 404 }));
  await page.getByRole("link", { name: "병원 찾기" }).last().click();
  await expect(title(page)).toHaveText("새 버전이 있어요");
  expect(loads).toBe(0);
  await expectGoodLook(page);
  await page.unroute("**/_next/static/**/*.js");
  await page.getByRole("button", { name: "새로고침" }).click();
  await expect(title(page)).toHaveText("어떤 진료를 찾으세요?");
});

test("S2-7 없는 주소는 404로 답하고 처음으로 가는 길을 둔다", async ({ page }) => {
  expect((await page.goto("/nothing"))?.status()).toBe(404);
  await expect(title(page)).toHaveText("페이지를 찾을 수 없어요");
  await expectGoodLook(page);
  await page.getByRole("link", { name: "처음으로" }).click();
  await expect(page).toHaveURL("/");
});
