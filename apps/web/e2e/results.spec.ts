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
  test(`S1-1 S4-18 ${person}의 요약에 민감한 검사 이름이 없다`, async ({ page }) => {
    await open(page, person);
    expect(await page.content()).not.toMatch(SENSITIVE);
    await expectGoodLook(page);
  });

  test(`S1-1 S2-10 ${person}의 따로 보는 결과는 주소와 탭 제목에 검사 이름이 없다`, async ({ page }) => {
    await open(page, person);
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

test("S5-14 S1-3 상세를 본 뒤 돌아가면 보던 연도가 남는다", async ({ page }) => {
  await open(page, "56세 남성");
  await page.goto("/results?year=2024");
  await page.getByRole("link", { name: /공복혈당/ }).click();
  await expect(title(page)).toHaveText("공복혈당");
  expect(await page.title()).not.toContain("혈당");
  await expect(page.getByRole("table")).toContainText("기록 없음");
  await expectGoodLook(page);
  await page.getByRole("link", { name: "결과로 돌아가기" }).click();
  await expect(title(page)).toHaveText("2024년 결과예요");
  await page.goBack();
  await page.goBack();
  await expect(title(page)).toHaveText("2024년 결과예요");
});

test("S5-1~S5-3 볼 수 없는 검사는 이유를 알리고 돌아갈 길을 둔다", async ({ page }) => {
  await open(page, "66세 여성");
  for (const name of ["nothing", "cognition"]) {
    await page.goto(`/results/${name}`);
    await expect(title(page)).toHaveText("없는 검사예요");
  }
  await page.goto("/results/lungCt");
  await expect(title(page)).toHaveText("받지 않은 검사예요");
  await page.goto("/results/ldl");
  await expect(title(page)).toHaveText("2026년에는 받지 않았어요");
  await expectGoodLook(page);
  await page.getByRole("navigation", { name: "기록이 있는 연도" }).getByRole("link").first().click();
  await expect(title(page)).toHaveText("LDL 콜레스테롤");
});

test("S5-8 S5-12 혈압은 위와 아래를 나눠 그리고 같은 값을 표로도 보여 준다", async ({ page }) => {
  await open(page, "66세 여성");
  await page.getByRole("link", { name: /혈압/ }).click();
  await expect(page.locator("figcaption")).toHaveText("위 혈압아래 혈압");
  await expect(page.getByRole("table")).toContainText("134/82 mmHg");
  await expectGoodLook(page);
});

test("S5-4 S5-10 기록이 한 번이면 그래프를, 기준이 없으면 막대를 그리지 않는다", async ({ page }) => {
  await open(page, "40세 남성");
  await page.goto("/results/glucose");
  await expect(title(page)).toHaveText("공복혈당");
  await expect(page.getByText("연도별 변화")).toHaveCount(0);
  await page.goto("/results/vision");
  await expect(page.getByText("고시에 판정 기준이 없어 값만 보여 드려요.")).toBeVisible();
  await expect(page.locator("main:visible").getByText(/^(정상|경계|질환 의심)$/)).toHaveCount(0);
  await expectGoodLook(page);
});

test("S5-11 S5-13 뜻, 할 일, 변화, 기준 순서이고 소견은 그래프 없이 최신순으로 보여 준다", async ({ page }) => {
  await open(page, "56세 남성");
  await page.goto("/results/stomach");
  await expect(title(page)).toBeVisible();
  const text = await page.locator("main:visible").innerText();
  const order = ["무슨 뜻인가요?", "다음에 할 일", "연도별 변화", "판정 기준과 출처"].map((name) => text.indexOf(name));
  expect(order).not.toContain(-1);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
  await expect(page.locator("figure")).toHaveCount(0);
  await expect(page.getByRole("rowheader")).toHaveText([/2026/, /2024/, /2022/, /2020/]);
});

test("P4-2 병원 찾기는 진료가 필요한 단계에만 권한다", async ({ page }) => {
  await open(page, "56세 남성");
  const find = page.locator("main:visible").getByRole("link", { name: "병원 찾기" });
  await page.goto("/results/triglyceride");
  await expect(title(page)).toHaveText("중성지방");
  await expect(find).toBeVisible();
  await page.goto("/results/ldl");
  await expect(title(page)).toHaveText("LDL 콜레스테롤");
  await expect(page.getByText("다음에 할 일")).toBeVisible();
  await expect(find).toHaveCount(0);
});
