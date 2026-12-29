import { expect, test, type Page } from "@playwright/test";
import { expectGoodLook } from "./look";

const KEY = "bodylog.my";
const YEAR = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", year: "numeric" }).format(new Date()));

const write = async (page: Page, values: Record<string, string>) => {
  for (const [label, value] of Object.entries(values)) {
    const box = page.getByLabel(label, { exact: true });
    if ((await box.evaluate((node) => node.tagName)) === "SELECT") await box.selectOption(value);
    else await box.fill(value);
  }
};
const SEX = "성별 (기준이 달라요)";
const see = (page: Page) => page.getByRole("button", { name: "결과 보기" }).click();
const saved = (page: Page) => page.evaluate((key) => localStorage.getItem(key), KEY);
const title = (page: Page) => page.getByRole("heading", { level: 1 });
const keep = (page: Page, exams: { year: number; treating?: string[]; values: Record<string, number> }[], sex = "male") =>
  page.addInitScript(([key, text]) => sessionStorage.getItem("ready") ?? (localStorage.setItem(key, text), sessionStorage.setItem("ready", "1")), [
    KEY,
    JSON.stringify({ version: 1, sex, exams: exams.map((exam) => ({ treating: [], ...exam })) }),
  ]);

test("P8-9 적고 저장하고 지우는 동안 적은 수치가 어떤 요청에도 실리지 않는다", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push([request.method(), request.url(), request.postData() ?? "", JSON.stringify(request.headers())].join(" ")));
  await page.goto("/");
  await page.getByRole("link", { name: "내 결과 넣어 보기" }).click();
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}`, 공복혈당: "4321", 감마지티피: "8765" });
  await see(page);
  await expect(title(page)).toHaveText("진료가 필요한 항목이 2개 있어요");
  await page.reload();
  await expect(title(page)).toHaveText("진료가 필요한 항목이 2개 있어요");
  await page.getByRole("link", { name: "예시 결과" }).first().click();
  await expect(page).toHaveURL(/login/);
  await page.goBack();
  await page.getByRole("button", { name: "모두 지우기" }).click();
  await page.getByRole("button", { name: "모두 지우기" }).click();
  await expect(title(page)).toHaveText("내 결과를 적어 주세요");
  expect(await saved(page)).toBeNull();
  expect(sent.length).toBeGreaterThan(5);
  expect(sent.filter((request) => /4321|8765/.test(request))).toEqual([]);
});

test("S12-7~S12-11 잘못된 칸이 있으면 저장하지 않고 첫 번째 칸으로 간다", async ({ page }) => {
  await page.goto("/my");
  await see(page);
  await expect(page.getByLabel(SEX)).toBeFocused();
  await write(page, { [SEX]: "female", "검진 연도": `${YEAR}` });
  await see(page);
  await expect(page.locator("[data-form-error]")).toBeFocused();
  await expect(page.getByText("수치를 하나 이상 적어 주세요")).toBeVisible();
  await write(page, { "위 혈압 (수축기)": "80", "아래 혈압 (이완기)": "120", 공복혈당: "99.5", AST: "abc" });
  await see(page);
  await expect(page.getByLabel("위 혈압 (수축기)")).toBeFocused();
  for (const text of ["위 혈압이 아래보다 높아야 해요", "소수점 없이 적어 주세요", "숫자로 적어 주세요"]) await expect(page.getByText(text)).toBeVisible();
  await expect(page.getByLabel("공복혈당")).toHaveValue("99.5");
  expect(await saved(page)).toBeNull();
  await expectGoodLook(page);
});

test("키보드로 칸을 옮겨 적고 Enter로 결과를 본다", async ({ page, browserName }) => {
  // Safari는 설정을 켜야 Tab으로 버튼에 갈 수 있어 Option+Tab을 쓴다.
  const tab = browserName === "webkit" ? "Alt+Tab" : "Tab";
  await page.goto("/my");
  const box = page.getByLabel("공복혈당");
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}` });
  await page.getByLabel("검진 연도").focus();
  for (let i = 0; i < 20 && !(await box.evaluate((node) => node === document.activeElement)); i++) await page.keyboard.press(tab);
  await page.keyboard.type("95");
  await page.keyboard.press("Enter");
  await expect(title(page)).toHaveText("검사한 항목은 모두 정상 범위예요");
  await expect(title(page)).toBeFocused();
});

test("S12-18 S12-19 두 해를 비교하고 지난 연도에는 할 일을 보이지 않는다", async ({ page }) => {
  await keep(page, [
    { year: YEAR - 2, values: { glucose: 95, systolic: 131, diastolic: 84 } },
    { year: YEAR, values: { glucose: 131, systolic: 118, diastolic: 76 } },
  ]);
  await page.goto("/my");
  await expect(page.getByText(`${YEAR - 2}년 정상 → 질환 의심`)).toBeVisible();
  await expect(page.getByText("진료나 확인 검사를 받아 보세요.")).toBeVisible();
  await expectGoodLook(page);
  await page.getByRole("button", { name: `${YEAR - 2}`, exact: true }).click();
  await expect(title(page)).toHaveText(`${YEAR - 2}년 결과예요`);
  await expect(page.getByText("생활 관리를 하고")).toBeHidden();
});

test("S12-5 연도를 잘못 적었으면 고칠 수 있고, 이미 적은 연도를 고르면 불러온다", async ({ page }) => {
  await keep(page, [
    { year: YEAR - 2, values: { glucose: 95 } },
    { year: YEAR, values: { glucose: 131 } },
  ]);
  await page.goto("/my");
  await page.getByRole("button", { name: `${YEAR}년 고치기` }).click();
  const year = page.getByLabel("검진 연도");
  await expect(year.locator(`option[value="${YEAR - 2}"]`)).toHaveCount(0);
  await year.selectOption(`${YEAR - 1}`);
  await expect(page.getByLabel("공복혈당")).toHaveValue("131");
  await see(page);
  await expect(page.getByRole("group", { name: "연도" }).getByRole("button")).toHaveText([`${YEAR - 2}`, `${YEAR - 1}`]);
  await page.getByRole("button", { name: "다른 연도 추가" }).click();
  await year.selectOption(`${YEAR - 2}`);
  await expect(page.getByText("이미 적은 연도라 그 내용을 불러왔어요")).toBeVisible();
  await expect(page.getByLabel("공복혈당")).toHaveValue("95");
  await page.getByRole("button", { name: "취소" }).click();
  await expect(title(page)).toHaveText("진료가 필요한 항목이 1개 있어요");
});

test("P3-12 판정하지 않은 LDL이 있으면 모두 정상이라고 말하지 않는다", async ({ page }) => {
  await keep(page, [{ year: YEAR, treating: ["diabetes"], values: { ldl: 120, bmi: 22 } }]);
  await page.goto("/my");
  await expect(title(page)).toHaveText("적은 값을 모아 뒀어요");
  await expect(page.getByText("기준이 다를 수 있어요. 다니는 병원에 확인하세요")).toBeVisible();
});

test("S12-20 3년 이상 지난 결과면 오래됐다고 알린다", async ({ page }) => {
  await keep(page, [{ year: YEAR - 3, values: { glucose: 95 } }]);
  await page.goto("/my");
  await expect(page.getByText("오래된 결과예요")).toBeVisible();
});

test("S12-23 키와 몸무게를 적으면 체질량지수를 채우고, 키와 몸무게는 저장하지 않는다", async ({ page }) => {
  await page.goto("/my");
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}`, 키: "175", 몸무게: "70" });
  const bmi = page.getByLabel("체질량지수");
  await expect(bmi).toHaveValue("22.9");
  await write(page, { 키: "17" });
  await expect(bmi).toHaveValue("");
  await write(page, { 체질량지수: "24.1", 키: "" });
  await expect(bmi).toHaveValue("24.1");
  await write(page, { 키: "175" });
  await expect(bmi).toHaveValue("22.9");
  await expectGoodLook(page);
  await see(page);
  await expect(title(page)).toHaveText("검사한 항목은 모두 정상 범위예요");
  expect(JSON.parse((await saved(page))!).exams[0].values).toEqual({ bmi: 22.9 });
});

test("S12-13 저장 공간이 막혀도 결과를 보여 주고 저장되지 않는다고 알린다", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "localStorage", { get: () => { throw new DOMException("막힘", "SecurityError"); } }));
  await page.goto("/my");
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}`, 공복혈당: "131" });
  await see(page);
  await expect(page.getByText("이 브라우저에는 저장할 수 없어요")).toBeVisible();
  await expect(title(page)).toHaveText("진료가 필요한 항목이 1개 있어요");
});

test("S12-14 저장된 내용이 깨졌으면 묻지 않고 지우지 않는다", async ({ page }) => {
  await page.addInitScript((key) => localStorage.getItem(key) ?? localStorage.setItem(key, "{깨짐"), KEY);
  await page.goto("/my");
  await expect(title(page)).toHaveText("저장된 결과를 읽을 수 없어요");
  expect(await saved(page)).toBe("{깨짐");
  await expectGoodLook(page);
  await page.getByRole("button", { name: "지우고 다시 적기" }).click();
  await expect(title(page)).toHaveText("내 결과를 적어 주세요");
});

test("S12-15 다른 탭에서 저장하거나 지우면 맞추고, 적던 내용은 지킨다", async ({ page, context }) => {
  await page.goto("/my");
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}`, 공복혈당: "131" });
  const other = await context.newPage();
  await other.goto("/my");
  await write(other, { [SEX]: "male", "검진 연도": `${YEAR - 2}`, 공복혈당: "95" });
  await see(other);
  await expect(title(other)).toHaveText("검사한 항목은 모두 정상 범위예요");
  await expect(page.getByLabel("공복혈당")).toHaveValue("131");
  await see(page);
  await expect(page.getByText(`${YEAR - 2}년 정상 → 질환 의심`)).toBeVisible();
  // 보던 연도는 그대로 두고, 더해진 연도만 고를 수 있게 한다.
  await expect(title(other)).toHaveText(`${YEAR - 2}년 결과예요`);
  await expect(other.getByRole("button", { name: `${YEAR}`, exact: true })).toBeVisible();
  await other.getByRole("button", { name: "모두 지우기" }).click();
  await other.getByRole("button", { name: "모두 지우기" }).click();
  await expect(title(page)).toHaveText("내 결과를 적어 주세요");
});

test("S12-15 적는 동안 다른 탭에서 적은 연도는 덮어쓰지 않는다", async ({ page, context }) => {
  await page.goto("/my");
  await write(page, { [SEX]: "male", "검진 연도": `${YEAR}`, 공복혈당: "131" });
  const other = await context.newPage();
  await other.goto("/my");
  await write(other, { [SEX]: "male", "검진 연도": `${YEAR}`, 공복혈당: "95" });
  await see(other);
  await expect(title(other)).toHaveText("검사한 항목은 모두 정상 범위예요");
  await see(page);
  await expect(page.getByText("다른 탭에서 이미 적은 연도예요. 다른 연도를 골라 주세요")).toBeVisible();
  await expect(page.getByLabel("검진 연도")).toBeFocused();
  expect(await saved(page)).toContain('"glucose":95');
  await write(page, { "검진 연도": `${YEAR - 1}` });
  await see(page);
  await expect(page.getByRole("group", { name: "연도" }).getByRole("button")).toHaveText([`${YEAR - 1}`, `${YEAR}`]);
});

test("S12-24 JavaScript가 준비되기 전에는 양식을 보여 주되 잠그고, 저장된 결과가 있으면 양식을 보이지 않는다", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/my");
  await expect(title(page)).toHaveText("내 결과를 적어 주세요");
  await expect(page.getByLabel("공복혈당")).toBeDisabled();
  await expect(page.getByRole("button", { name: "결과 보기" })).toBeDisabled();
  await page.evaluate((key) => localStorage.setItem(key, "{}"), KEY);
  await page.reload();
  await expect(page.getByText("불러오는 중")).toBeAttached();
  await expect(title(page)).toBeHidden();
});

test("S12-16 JavaScript 파일을 받지 못하면 알린다", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/my");
  const notice = page.getByText("이 화면은 JavaScript가 필요해요");
  await expect(notice).toBeHidden();
  await expect(notice).toBeVisible({ timeout: 7000 });
});
