import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const WIDTHS = [320, 375, 768, 1280, 1440];

/** 가로로 넘치지 않고 접근성 문제가 없는지 너비마다 확인한다(S10-1, S10-3). */
export async function expectGoodLook(page: Page) {
  // 다섯 너비의 접근성 검사만으로 CI의 WebKit에서 6초 넘게 걸린다. 화면이 멈춘 것을 찾는 기본 제한과 나눠 센다.
  test.setTimeout(test.info().timeout + 15_000);
  const before = page.viewportSize();
  for (const width of WIDTHS) {
    await page.setViewportSize({ width, height: 900 });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, `${width}px에서 넘친 너비`).toBeLessThanOrEqual(0);
    // 네이버 버튼의 색은 네이버가 정한 것이라 대비 검사에서 뺀다(design-system.md).
    const { violations } = await new AxeBuilder({ page }).exclude("a[href^='/login/naver']").analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`), `${width}px 접근성`).toEqual([]);
  }
  if (before) await page.setViewportSize(before);
}
