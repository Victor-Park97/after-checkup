import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { expectGoodLook } from "./look";
import { makePdf, sheet } from "./pdf";

const YEAR = Number(new Intl.DateTimeFormat("en", { timeZone: "Asia/Seoul", year: "numeric" }).format(new Date()));
const LOCKED = readFileSync(join(__dirname, "locked.pdf"));
const pick = async (page: Page, buffer: Buffer, name = "결과지.pdf") => {
  await expect(page.getByRole("button", { name: "PDF 고르기" })).toBeEnabled();
  await page.getByLabel("결과지 PDF").setInputFiles({ name, mimeType: "application/pdf", buffer });
};
const box = (page: Page, label: string) => page.getByLabel(label, { exact: true });

const REPORT = makePdf(
  sheet("수검자 성명 | 홍길동 | 주민등록번호 | 800101-1234567", `검진일 | ${YEAR}.03.02`, "성별 | 남"),
  sheet("검사항목 | 결과 | 참고치", "공복혈당(mg/dL) | 4321 | 100미만", "혈압(수축기/이완기) | 128 / 82 mmHg", "혈색소(g/dL) | 14.8 | 남 13-16.5", "감마지티피(γGTP)(IU/L) | 8765 | 63이하", "중성지방(mg/dL) | 해당없음 | 150미만"),
);

test("S12-25 S12-26 S12-28 P8-16 결과지를 읽어 채우고, 파일의 내용은 어떤 요청에도 실리지 않는다", async ({ page }) => {
  const sent: string[] = [];
  page.on("request", (request) => sent.push([request.method(), request.url(), request.postData() ?? "", JSON.stringify(request.headers())].join(" ")));
  await page.goto("/my");
  await pick(page, REPORT);
  // 4321은 사람에게 나올 수 없는 크기라 읽지 않는다(S12-27).
  await expect(page.getByText("수치 4개를 읽었어요")).toBeVisible();
  await expect(box(page, "위 혈압 (수축기)")).toHaveValue("128");
  await expect(box(page, "아래 혈압 (이완기)")).toHaveValue("82");
  await expect(box(page, "혈색소")).toHaveValue("14.8");
  await expect(box(page, "감마지티피")).toHaveValue("8765");
  await expect(box(page, "감마지티피")).toHaveAccessibleDescription(/PDF에서 읽은 값 8765/);
  await expect(box(page, "검진 연도")).toHaveValue(`${YEAR}`);
  await expect(box(page, "성별 (기준이 달라요)")).toHaveValue("male");
  for (const label of ["공복혈당", "중성지방"]) {
    await expect(box(page, label)).toHaveValue("");
    await expect(box(page, label)).toHaveAccessibleDescription(/PDF에서 찾지 못했어요/);
  }
  await expect(page.getByText(/홍길동|800101/)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await box(page, "중성지방").fill("148");
  await page.getByRole("button", { name: "결과 보기" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("진료가 필요한 항목이 1개 있어요");
  expect(await page.evaluate(() => localStorage.getItem("bodylog.my"))).not.toMatch(/홍길동|800101/);
  expect(sent.length).toBeGreaterThan(5);
  expect(sent.filter((request) => /4321|8765|800101|%ED%99%8D/.test(request) || (!request.startsWith("GET") && !request.startsWith("HEAD")))).toEqual([]);
});

test("S12-26 S12-28 이미 적은 칸은 바꾸지 않고, 고른 연도가 다르면 알린다", async ({ page }) => {
  await page.goto("/my");
  await box(page, "혈색소").fill("15.1");
  await box(page, "검진 연도").selectOption(`${YEAR - 2}`);
  await pick(page, REPORT);
  await expect(page.getByText(`PDF의 검진 연도는 ${YEAR}년이에요`)).toBeVisible();
  await expect(box(page, "혈색소")).toHaveValue("15.1");
  await expect(box(page, "혈색소")).toHaveAccessibleDescription(/PDF에서 읽은 값 14.8/);
  await expect(box(page, "검진 연도")).toHaveValue(`${YEAR - 2}`);
});

test("S12-5 S12-26 이미 저장한 연도의 결과지면 저장된 값을 두고 빈 칸만 채운다", async ({ page }) => {
  await page.addInitScript((year) => localStorage.setItem("bodylog.my", JSON.stringify({ version: 1, sex: "male", exams: [{ year, treating: [], values: { hemoglobin: 15.1 } }] })), YEAR);
  await page.goto("/my");
  await page.getByRole("button", { name: "다른 연도 추가" }).click();
  await pick(page, REPORT);
  await expect(page.getByText("이미 적은 연도라 그 내용을 불러왔어요")).toBeVisible();
  await expect(box(page, "혈색소")).toHaveValue("15.1");
  await expect(box(page, "위 혈압 (수축기)")).toHaveValue("128");
});

test("S12-29 비밀번호가 걸려 있으면 묻고, 틀리면 알린다", async ({ page }) => {
  await page.goto("/my");
  await pick(page, LOCKED);
  await expect(box(page, "PDF 비밀번호")).toBeFocused();
  await box(page, "PDF 비밀번호").fill("0000");
  await page.getByRole("button", { name: "열기" }).click();
  await expect(page.getByText("비밀번호가 맞지 않아요")).toBeVisible();
  await expectGoodLook(page);
  await box(page, "PDF 비밀번호").fill("1234");
  await page.keyboard.press("Enter");
  await expect(page.getByText("수치 2개를 읽었어요")).toBeVisible();
  await expect(box(page, "공복혈당")).toHaveValue("103");
  await expect(page).toHaveURL(/\/my$/);
});

test("S12-30 S12-31 읽지 못한 이유를 알리고 적던 내용을 지키며, 다시 고를 수 있다", async ({ page }) => {
  await page.goto("/my");
  await box(page, "공복혈당").fill("99");
  await pick(page, makePdf(sheet("안내문")));
  await expect(page.getByText("이 PDF에서는 수치를 읽지 못했어요")).toBeVisible();
  await pick(page, Buffer.from("사진"));
  await expect(page.getByText("PDF가 아니거나 손상된 파일이에요")).toBeVisible();
  await pick(page, Buffer.alloc(20 * 1024 * 1024 + 1));
  await expect(page.getByText("20MB가 넘는 파일은 읽을 수 없어요")).toBeVisible();
  await expect(box(page, "공복혈당")).toHaveValue("99");
  await pick(page, REPORT);
  await expect(page.getByText("수치 4개를 읽었어요")).toBeVisible();
});

test("S12-26 휴대폰에서 비밀번호 칸과 읽은 결과가 아래 메뉴에 가리지 않는다", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/my");
  const expectClear = async (text: string) => {
    const shown = page.getByText(text);
    await expect(shown).toBeVisible();
    await expect.poll(() => shown.evaluate((node) => {
      const { left, top, width, height } = node.getBoundingClientRect();
      return node.contains(document.elementFromPoint(left + width / 2, top + height / 2));
    })).toBe(true);
  };
  await pick(page, LOCKED);
  await expectClear("PDF 비밀번호");
  await box(page, "PDF 비밀번호").fill("1234");
  await page.keyboard.press("Enter");
  await expectClear("수치 2개를 읽었어요");
});

test("S12-32 읽는 도구를 받지 못하면 알린다", async ({ page }) => {
  await page.goto("/my");
  await expect(page.getByRole("button", { name: "PDF 고르기" })).toBeEnabled();
  await page.route(/turbopack-worker/, (route) => route.abort());
  await pick(page, REPORT);
  await expect(page.getByText("PDF를 읽지 못했어요. 연결을 확인하고 다시 해 주세요")).toBeVisible();
});

test("S10-1 S10-3 읽은 뒤의 화면이 넘치지 않고 접근성 문제가 없다", async ({ page }) => {
  await page.goto("/my");
  await pick(page, REPORT);
  await expect(page.getByText("수치 4개를 읽었어요")).toBeVisible();
  await expectGoodLook(page);
});
