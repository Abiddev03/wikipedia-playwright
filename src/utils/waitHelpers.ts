import { Page } from '@playwright/test';

export async function waitForNetworkIdle(page: Page, timeout = 3000): Promise<void> {
  await page.waitForLoadState('networkidle');
}

export async function waitForArticleContent(page: Page): Promise<void> {
  await page.locator('#mw-content-text').first().waitFor({ state: 'visible', timeout: 15000 });
}

export async function waitForPageReady(page: Page): Promise<void> {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForLoadState('load');
}
