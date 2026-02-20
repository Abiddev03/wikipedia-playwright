import { Page, Locator } from '@playwright/test';
import { WikipediaArticlePage } from './WikipediaArticlePage';

export class WikipediaTableArticlePage extends WikipediaArticlePage {
  get mainTable(): Locator {
    return this.page.locator('table.wikitable').first();
  }

  get tableRows(): Locator {
    return this.mainTable.locator('tbody tr');
  }

  async expectTableExists(): Promise<void> {
    await this.waitForContent();
    await this.mainTable.waitFor({ state: 'visible', timeout: 10000 });
  }

  async expectTableHasRows(): Promise<void> {
    await this.expectTableExists();
    const count = await this.tableRows.count();
    if (count === 0) {
      throw new Error('Expected table to have at least one row.');
    }
  }

  async getColumnValues(columnIndex: number): Promise<string[]> {
    await this.expectTableExists();
    const rows = this.tableRows;
    const count = await rows.count();
    const values: string[] = [];
    for (let i = 0; i < count; i++) {
      const cells = rows.nth(i).locator('td, th');
      const cell = cells.nth(columnIndex);
      if ((await cell.count()) > 0) {
        values.push((await cell.innerText()).trim());
      }
    }
    return values;
  }

  async clickSortableHeader(columnIndex: number): Promise<void> {
    await this.expectTableExists();
    const header = this.mainTable.locator('th').nth(columnIndex);
    const link = header.locator('a').first();
    if ((await link.count()) > 0) {
      await link.click();
    } else {
      await header.click();
    }
    await this.page.waitForLoadState('domcontentloaded');
    await this.mainTable.waitFor({ state: 'visible' });
  }

  async expectSortingChangesOrder(columnIndex: number): Promise<void> {
    const before = await this.getColumnValues(columnIndex);
    if (before.length < 2) {
      return;
    }
    await this.clickSortableHeader(columnIndex);
    const after = await this.getColumnValues(columnIndex);
    const beforeStr = before.join('|');
    const afterStr = after.join('|');
    if (beforeStr === afterStr) {
      throw new Error(
        `Expected sorting to change row order for column ${columnIndex}. Before: ${beforeStr}; After: ${afterStr}`
      );
    }
  }
}
