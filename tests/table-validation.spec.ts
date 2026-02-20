import { test, expect } from '@playwright/test';
import { WikipediaHomePage } from '../src/pages/WikipediaHomePage';
import { WikipediaTableArticlePage } from '../src/pages/WikipediaTableArticlePage';
import { TestData } from '../src/utils/constants';

test.describe('Table Validation', () => {
  test.beforeEach(async ({ page }) => {
    const homePage = new WikipediaHomePage(page);
    await homePage.goToEnglishAndSearch(TestData.TABLE_ARTICLE_SEARCH);
  });

  test('table exists and has more than zero rows', async ({ page }) => {
    const tablePage = new WikipediaTableArticlePage(page);
    await tablePage.expectTableExists();
    await tablePage.expectTableHasRows();

    const rowCount = await tablePage.tableRows.count();
    expect(rowCount).toBeGreaterThan(0);
  });

  test('sorting changes row order', async ({ page }) => {
    const tablePage = new WikipediaTableArticlePage(page);
    await tablePage.expectTableExists();
    await tablePage.expectTableHasRows();

    await tablePage.expectSortingChangesOrder(1);
  });
});
