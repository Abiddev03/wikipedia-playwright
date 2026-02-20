import { test, expect } from '@playwright/test';
import { WikipediaHomePage } from '../src/pages/WikipediaHomePage';
import { WikipediaArticlePage } from '../src/pages/WikipediaArticlePage';
import { TestData } from '../src/utils/constants';

test.describe('Navigation Workflow', () => {
  test.beforeEach(async ({ page }) => {
    const homePage = new WikipediaHomePage(page);
    await homePage.goToEnglishAndSearch(TestData.SEARCH_TERM);
    const articlePage = new WikipediaArticlePage(page);
    await articlePage.expectArticleLoaded();
  });

  test('click Contents in sidebar and validate new page loads with non-empty title', async ({ page }) => {
    const articlePage = new WikipediaArticlePage(page);
    await articlePage.clickSidebarLink(TestData.SIDEBAR_LINKS.CONTENTS);

    await page.waitForURL((url) => url.pathname.includes('/wiki/'), { timeout: 10000 });
    const newArticle = new WikipediaArticlePage(page);
    await newArticle.expectArticleLoaded();
    await newArticle.expectPageTitleNotEmpty();
  });

  test('click Random article in sidebar and validate new page loads with non-empty title', async ({ page }) => {
    const articlePage = new WikipediaArticlePage(page);
    await articlePage.clickSidebarLink(TestData.SIDEBAR_LINKS.RANDOM_ARTICLE);

    await page.waitForURL((url) => url.pathname.includes('/wiki/'), { timeout: 15000 });
    const newArticle = new WikipediaArticlePage(page);
    await newArticle.expectArticleLoaded();
    await newArticle.expectPageTitleNotEmpty();
  });
});
