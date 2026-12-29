import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { SignJWT } from "jose";
import { expectGoodLook } from "./look";

const loginWith = async (page: Page, answer: string, next = "/results") => {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.getByRole("link", { name: "네이버로 로그인" }).click();
  await page.getByRole("link", { name: answer }).click();
};
const openExample = async (page: Page, name: string, from = "/demo") => {
  await page.goto(from);
  await page.getByRole("button", { name }).click();
  // 끝나기 전에 다른 주소로 가면 브라우저가 로그인 요청을 취소한다.
  await expect(page).not.toHaveURL(/\/demo/);
};
const session = async (context: BrowserContext) => (await context.cookies()).find(({ name }) => name === "session");
const putSession = async (context: BrowserContext, value: string) => context.addCookies([{ name: "session", value, url: "http://localhost:3100" }]);
const seal = (secret: string, until: number) =>
  new SignJWT({ id: "test", via: "demo", person: "woman28", until }).setProtectedHeader({ alg: "HS256" }).setAudience("session").sign(new TextEncoder().encode(secret));

test("S3-5 S3-10 결과 주소로 들어오면 로그인으로 가고, 예시를 고르면 보려던 화면으로 간다", async ({ page }) => {
  await page.goto("/results?year=2024");
  await expect(page.getByText("먼저 로그인해 주세요")).toBeVisible();
  await page.getByRole("link", { name: "로그인 없이 예시로 둘러보기" }).click();
  await page.getByRole("button", { name: "28세 여성" }).click();
  await expect(page).toHaveURL("/results?year=2024");
  await expect(page.getByText("28세 여성 예시")).toBeVisible();
});

test("S3-16 다른 사이트나 제어문자가 든 주소로 보내지 않는다", async ({ page, context }) => {
  for (const next of ["//evil.example", "/\\evil.example", "https://evil.example/results", "/\t/evil.example", "/login"]) {
    await context.clearCookies();
    await openExample(page, "28세 여성", `/demo?next=${encodeURIComponent(next)}`);
    await expect(page, next).toHaveURL("/results");
  }
  await context.clearCookies();
  await loginWith(page, "28세 여성으로 동의", "//evil.example");
  await expect(page).toHaveURL("/results");
});

test("S3-6 만료된 쿠키로는 결과를 볼 수 없고 만료됐다고 알린다", async ({ page, context }) => {
  await putSession(context, await seal(process.env.SESSION_SECRET!, Date.now() + 60_000));
  await page.goto("/results");
  await expect(page).toHaveURL("/results");
  await putSession(context, await seal(process.env.SESSION_SECRET!, Date.now() - 1));
  await page.goto("/results");
  await expect(page.getByText("1시간이 지나 로그아웃됐어요")).toBeVisible();
});

test("S3-7 서명이 틀린 쿠키는 처음 들어온 것과 같다", async ({ page, context }) => {
  await putSession(context, await seal("x".repeat(40), Date.now() + 60_000));
  await page.goto("/results");
  await expect(page.getByText("먼저 로그인해 주세요")).toBeVisible();
});

test("S3-20 끝낸 뒤 뒤로 가도 결과가 보이지 않는다", async ({ page }) => {
  await openExample(page, "28세 여성");
  await expect(page).toHaveURL("/results");
  await page.getByRole("button", { name: "끝내기" }).click();
  await expect(page).toHaveURL("/");
  await page.goBack();
  // Next가 화면 데이터를 받을 때 쓰는 `_rsc`가 뒤에 붙을 수 있다.
  await expect(page).toHaveURL(/\/login\?reason=login&next=%2Fresults(&_rsc=.*)?$/);
  await expect(page.getByText("28세 여성 예시")).toBeHidden();
});

test("S3-18 다른 탭에서 끝내면 돌아왔을 때 이 탭도 나간다", async ({ page, context }) => {
  await openExample(page, "28세 여성");
  await expect(page.getByText("28세 여성 예시")).toBeVisible();
  await context.clearCookies({ name: "session" });
  // 화면이 준비되기 전에 보낸 신호는 받지 못하므로 바뀔 때까지 다시 돌아온다.
  await expect(async () => {
    await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
    await expect(page.getByText("먼저 로그인해 주세요")).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test("S3-1 P8-7 네이버로 들어오면 성별과 연령대로 고르고 이름은 남기지 않는다", async ({ page, context }) => {
  await loginWith(page, "28세 여성으로 동의");
  await expect(page).toHaveURL("/results");
  await expect(page.getByRole("button", { name: "로그아웃" })).toBeVisible();
  expect(await page.content()).not.toContain("홍길동");
  const cookie = await session(context);
  expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
  const saved = JSON.parse(Buffer.from(cookie!.value.split(".")[1], "base64url").toString());
  expect(Object.keys(saved).sort()).toEqual(["aud", "id", "person", "until", "via"]);
  expect(saved.person).toBe("woman28");
});

test("P8-8 성별과 연령대를 받지 못해도 들어온다", async ({ page }) => {
  await loginWith(page, "성별과 연령대 없이 동의");
  await expect(page).toHaveURL("/results");
});

for (const [rule, answer, text] of [
  ["S3-22", "취소", "네이버 로그인을 취소했어요"],
  ["S3-23", "다른 state로 돌아가기", "로그인하지 못했어요"],
  ["S3-24", "토큰 실패", "로그인하지 못했어요"],
  ["S3-24", "회원 정보 실패", "로그인하지 못했어요"],
]) {
  test(`${rule} 네이버에서 ${answer}이면 알리고 보려던 주소를 유지한다`, async ({ page, context }) => {
    await loginWith(page, answer, "/results?year=2024");
    await expect(page.getByText(text)).toBeVisible();
    await expect(page).toHaveURL(/next=%2Fresults%3Fyear%3D2024$/);
    expect(await session(context)).toBeUndefined();
  });
}

test("S3-12 이미 로그인했으면 자동으로 넘기지 않는다", async ({ page }) => {
  await openExample(page, "28세 여성");
  await page.goto("/login");
  await page.getByRole("link", { name: "이어서 보기" }).click();
  await expect(page).toHaveURL("/results");
});

test("다른 사이트가 보낸 요청으로 들어오거나 나갈 수 없다", async ({ page, context }) => {
  const headers = { origin: "https://evil.example" };
  await context.request.post("/demo/start", { headers, form: { person: "woman28" } });
  expect(await session(context)).toBeUndefined();
  await openExample(page, "28세 여성");
  await expect(page).toHaveURL("/results");
  await context.request.post("/logout", { headers });
  expect(await session(context)).toBeDefined();
});

test("S3-15 JavaScript 파일을 받지 못해도 예시와 네이버 로그인이 된다", async ({ page, context }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await openExample(page, "28세 여성");
  await expect(page).toHaveURL("/results");
  await context.clearCookies();
  await loginWith(page, "28세 여성으로 동의");
  await expect(page).toHaveURL("/results");
});

for (const path of ["/", "/login?reason=failed", "/demo"]) {
  test(`S10-1 ${path} 화면이 넘치지 않고 접근성 문제가 없다`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectGoodLook(page);
  });
}
