import { test, expect } from '@playwright/test';
import { WikipediaHomePage } from '../src/pages/WikipediaHomePage';
import { WikipediaArticlePage } from '../src/pages/WikipediaArticlePage';
import { TestData } from '../src/utils/constants';

test.describe('Search Workflow', () => {
  test('navigate to Wikipedia, select English, search for term and validate article', async ({ page }) => {
    const homePage = new WikipediaHomePage(page);
    const articlePage = new WikipediaArticlePage(page);

    await homePage.goToEnglishAndSearch(TestData.SEARCH_TERM);

    await articlePage.expectArticleLoaded();
    await articlePage.expectTableOfContentsPresent();
    await articlePage.expectFirstParagraphContainsKeywords(TestData.SEARCH_TERM_KEYWORDS);
  });

  test('article page has non-empty title after search', async ({ page }) => {
    const homePage = new WikipediaHomePage(page);
    const articlePage = new WikipediaArticlePage(page);

    await homePage.goToEnglishAndSearch(TestData.SEARCH_TERM);
    await articlePage.expectArticleLoaded();

    const title = await articlePage.getArticleTitle();
    expect(title.length).toBeGreaterThan(0);
    expect(title.toLowerCase()).toContain(TestData.SEARCH_TERM.toLowerCase());
  });
});
