import { expect, test, type Page } from "@playwright/test";
import { expectGoodLook } from "./look";

const open = async (page: Page, person: string) => {
  await page.goto("/demo");
  await page.getByRole("button", { name: person }).click();
  await expect(page.getByText(`${person} 예시`)).toBeVisible();
};
const title = (page: Page) => page.getByRole("heading", { level: 1 });
const SENSITIVE = /우울|PHQ|조기정신|CAPE|인지기능|간염/;

for (const person of ["28세 여성", "40세 남성", "56세 남성", "66세 여성"]) {
  test(`S1-1 S2-10 S4-18 ${person}의 요약, 주소, 탭 제목에 민감한 검사 이름이 없다`, async ({ page }) => {
    await open(page, person);
    expect(await page.content()).not.toMatch(SENSITIVE);
    await expectGoodLook(page);
    await page.getByRole("link", { name: /따로 (확인할|모아 둔) 결과가 있어요/ }).click();
    await expect(title(page)).toHaveText("따로 보는 결과");
    await expect(page.locator("main:visible")).toContainText(SENSITIVE);
    expect(decodeURIComponent(page.url()) + (await page.title())).not.toMatch(SENSITIVE);
    await expectGoodLook(page);
  });
}

test("S4-15 S1-3 없는 연도는 최신으로 보여 주고, 고른 연도는 새로고침과 뒤로 가기에도 남는다", async ({ page }) => {
  await open(page, "66세 여성");
  await page.goto("/results?year=2018");
  await expect(page.getByText("2018년 기록이 없어 최신 결과를 보여 드려요")).toBeVisible();
  await page.getByRole("link", { name: "2020", exact: true }).click();
  await expect(title(page)).toHaveText("2020년 결과예요");
  await page.reload();
  await expect(title(page)).toHaveText("2020년 결과예요");
  await expect(page.getByText("다음 검진은")).toBeHidden();
  await page.getByRole("link", { name: /따로 / }).click();
  await expect(title(page)).toHaveText("따로 보는 결과");
  await page.goBack();
  await expect(title(page)).toHaveText("2020년 결과예요");
  await page.getByRole("link", { name: "최신 결과 보기" }).click();
  await expect(title(page)).toHaveText(/다시 확인할 항목이/);
});

test("S2-2 S3-18 다른 탭에서 다른 예시를 열면 이름과 결과가 함께 바뀐다", async ({ page, context }) => {
  await open(page, "56세 남성");
  const other = await context.newPage();
  await other.goto("/");
  await context.clearCookies({ name: "session" });
  await open(other, "28세 여성");
  await expect(async () => {
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByText("28세 여성 예시")).toBeVisible({ timeout: 1000 });
  }).toPass();
  await expect(title(page)).toHaveText("따로 확인할 결과가 있어요");
  await expect(page.getByText("56세 남성 예시")).toBeHidden();
});
